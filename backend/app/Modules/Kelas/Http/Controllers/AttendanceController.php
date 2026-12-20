<?php

namespace App\Modules\Kelas\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\ClassSession;
use App\Models\Member;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    /** Absensi scan QR IC Card (isi QR: nomor peserta). */
    public function qr(Request $request): JsonResponse
    {
        $data = $request->validate([
            'session_id' => 'required|exists:class_sessions,id',
            'member_number' => 'required|string',
            'status' => 'nullable|in:hadir,izin,sakit,tidak_hadir',
        ]);
        $member = Member::where('member_number', $data['member_number'])->firstOrFail();
        $session = ClassSession::findOrFail($data['session_id']);
        $attendance = Attendance::updateOrCreate(
            ['session_id' => $session->id, 'member_id' => $member->id],
            ['status' => $data['status'] ?? 'hadir', 'checked_in_at' => now(), 'method' => 'qr'],
        );
        return response()->json(['data' => $attendance->load('member')]);
    }

    public function index(Request $request): JsonResponse
    {
        $q = Attendance::with(['member', 'session'])->latest('id');
        if ($request->query('session_id')) {
            $q->where('session_id', $request->query('session_id'));
        }
        return response()->json(['data' => $q->paginate(100)]);
    }
}
