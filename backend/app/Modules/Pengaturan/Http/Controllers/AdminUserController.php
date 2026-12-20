<?php

namespace App\Modules\Pengaturan\Http\Controllers;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Hak Akses: kelola akun pengguna (khusus Super Admin, dijaga middleware role). */
class AdminUserController extends Controller
{
    private function rules(?int $id = null): array
    {
        return [
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($id)],
            'password' => $id ? 'nullable|string|min:8' : 'required|string|min:8',
            'role' => ['required', Rule::enum(Role::class)],
            'whatsapp' => 'nullable|string',
            'member_id' => 'nullable|exists:members,id',
            'partner_id' => 'nullable|exists:partners,id',
            'institution' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ];
    }

    private function present(User $u): array
    {
        return [
            'id' => $u->id, 'name' => $u->name, 'email' => $u->email,
            'role' => $u->role->value, 'role_label' => $u->role->label(),
            'whatsapp' => $u->whatsapp, 'member_id' => $u->member_id,
            'partner_id' => $u->partner_id, 'institution' => $u->institution,
            'is_active' => (bool) $u->is_active,
        ];
    }

    private function audit(Request $request, string $action, ?int $subjectId): void
    {
        AuditLog::create([
            'user_id' => $request->user()->id, 'role' => $request->user()->role->value,
            'action' => $action, 'subject_type' => 'user', 'subject_id' => $subjectId,
            'ip_address' => $request->ip(), 'created_at' => now(),
        ]);
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => User::orderBy('role')->orderBy('name')->get()
            ->map(fn (User $u) => $this->present($u))]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules());
        $user = User::create($data);
        $this->audit($request, 'akun_dibuat', $user->id);
        return response()->json(['data' => $this->present($user)], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $rules = collect($this->rules($id))->map(fn ($r) => is_string($r) ? 'sometimes|'.$r : $r)->all();
        $data = $request->validate($rules);
        if (empty($data['password'] ?? null)) {
            unset($data['password']);
        }
        $user->update($data);
        $this->audit($request, 'akun_diubah', $user->id);
        return response()->json(['data' => $this->present($user)]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        abort_if($request->user()->id === $id, 422, 'Tidak dapat menghapus akun sendiri.');
        User::findOrFail($id)->delete();
        $this->audit($request, 'akun_dihapus', $id);
        return response()->json(['message' => 'Akun dihapus.']);
    }
}
