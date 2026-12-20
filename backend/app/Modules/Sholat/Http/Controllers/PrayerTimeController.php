<?php

namespace App\Modules\Sholat\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Sholat\PrayerTimeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrayerTimeController extends Controller
{
    public function __invoke(Request $request, PrayerTimeService $service): JsonResponse
    {
        $city = $request->query('city', config('istithoah.prayer.default_city'));
        return response()->json(['data' => $service->today($city)]);
    }
}
