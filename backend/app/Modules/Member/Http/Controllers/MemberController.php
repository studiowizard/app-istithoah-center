<?php

namespace App\Modules\Member\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\Invoice;
use App\Models\Member;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MemberController extends CrudController
{
    protected string $model = Member::class;
    protected array $rules = ['name'=>'required|string|max:255','member_number'=>'nullable|string|unique:members,member_number','portion_number'=>'nullable|string','whatsapp'=>'nullable|string','email'=>'nullable|email','kecamatan'=>'nullable|string','kbihu'=>'nullable|string','risk_level'=>'nullable|in:rendah,sedang,tinggi,belum_dinilai','estimated_departure_year'=>'nullable|integer','rombongan_id'=>'nullable|exists:rombongan,id','card_status'=>'nullable|in:belum,sudah,perlu_cetak_ulang','status'=>'nullable|string','old_group'=>'nullable|string|max:255','blood_type'=>'nullable|string|max:10','emergency_contact'=>'nullable|string|max:255','notes'=>'nullable|string','birth_date'=>'nullable|date|before_or_equal:today'];
    protected array $with = ['rombongan', 'latestScreening', 'screenings'];

    /** Tarif resmi pendaftaran member + cetak kartu (Pengaturan — Tarif, bawaan Rp25.000). */
    public static function registrationCardFee(): int
    {
        $tarif = Setting::where('key', 'tarif')->value('value');
        $tarif = is_string($tarif) ? (json_decode($tarif, true) ?: []) : ($tarif ?: []);
        $fee = $tarif['registration_card_fee'] ?? config('istithoah.tariffs.registration_card_fee', 25000);
        return max(0, (int) $fee);
    }

    /** Tagihan pendaftaran + cetak kartu pertama; dibuat sekali per member. */
    public static function ensureRegistrationInvoice(Member $member): ?Invoice
    {
        $existing = $member->invoices()->get()->first(fn ($i) =>
            collect($i->components ?? [])->contains(fn ($c) => ($c['type'] ?? null) === 'pendaftaran_cetak_kartu'));
        if ($existing) return $existing;
        $fee = self::registrationCardFee();
        return Invoice::create([
            'member_id' => $member->id,
            'invoice_number' => 'INV-IC-'.now()->year.'-'.str_pad((string) (Invoice::count() + 1), 4, '0', STR_PAD_LEFT),
            'components' => [['type' => 'pendaftaran_cetak_kartu',
                'label' => 'Pendaftaran Member dan Cetak Kartu', 'amount' => $fee]],
            'total' => $fee,
            'status' => 'belum_dibayar',
            'notes' => 'Biaya pendaftaran member dan cetak kartu Istithoah Center.',
        ]);
    }

    /** Daftar member dengan skala prioritas pelayanan dari screening terakhir.
     *  ?priority=1..4|belum menyaring; ?sort=priority mengurutkan Prioritas 1 dulu
     *  (belum screening terakhir), lalu skor pilar terendah. */
    public function index(Request $request): JsonResponse
    {
        $q = Member::with($this->with)->latest('id');
        if ($search = $request->query('search')) $q->where('name', 'like', "%{$search}%");
        $members = $q->get();
        if ($priority = $request->query('priority')) {
            $level = $priority === 'belum' ? 0 : (int) $priority;
            $members = $members->filter(fn ($m) => $m->priority_level === $level)->values();
        }
        if ($request->query('sort') === 'priority') {
            $members = $members->sortBy(fn ($m) => [
                $m->priority_level === 0 ? 5 : $m->priority_level,
                $m->service_priority['lowest_score'] ?? 999,
                $m->name,
            ])->values();
        }
        return response()->json(['data' => $members]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules);
        $data['member_number'] ??= 'IC-'.now()->year.'-'.str_pad((string) (Member::count() + 1), 4, '0', STR_PAD_LEFT);
        $member = Member::create($data);
        $invoice = self::ensureRegistrationInvoice($member);
        $member->load('rombongan');
        $member->setAttribute('registration_invoice', $invoice);
        return response()->json(['data' => $member], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $member = Member::findOrFail($id);
        $wasPrinted = $member->card_status === 'sudah';
        $rules = collect($this->rules)->map(fn ($r) => 'sometimes|'.$r)->all();
        $member->update($request->validate($rules));
        // Cetak kartu pertama: pastikan tagihan pendaftaran + cetak kartu ada.
        if (! $wasPrinted && $member->card_status === 'sudah') {
            self::ensureRegistrationInvoice($member);
        }
        return response()->json(['data' => $member->load('rombongan')]);
    }

    /** Tagihan satu member untuk detail member (Super Admin/Wali Kelas). */
    public function invoices(int $id): JsonResponse
    {
        $member = Member::findOrFail($id);
        return response()->json(['data' => $member->invoices()->latest('id')->get(),
            'registration_card_fee' => self::registrationCardFee()]);
    }

    /** Unggah foto peserta (dipakai IC Card); kartu tercetak ditandai perlu cetak ulang. */
    public function uploadPhoto(Request $request, int $id): JsonResponse
    {
        $request->validate(['photo' => 'required|image|max:5120']);
        $member = Member::findOrFail($id);
        $path = $request->file('photo')->store('members', 'public');
        $member->photo_path = $path;
        if ($member->card_status === 'sudah') $member->card_status = 'perlu_cetak_ulang';
        $member->save();
        return response()->json(['data' => $member->load('rombongan')]);
    }
}
