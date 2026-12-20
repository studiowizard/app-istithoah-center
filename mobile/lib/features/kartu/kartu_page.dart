import 'package:flutter/material.dart';

import '../../core/api_client.dart';

/// IC Card digital member (Versi A: gradasi hijau tua, nomor emas).
class KartuPage extends StatefulWidget {
  const KartuPage({super.key, required this.api});
  final ApiClient api;
  @override
  State<KartuPage> createState() => _KartuPageState();
}

class _KartuPageState extends State<KartuPage> {
  late final Future<Map<String, dynamic>> _future =
      widget.api.get('/portal/kartu');

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Map<String, dynamic>>(
      future: _future,
      builder: (context, snap) {
        final data = (snap.data?['data'] as Map?) ?? const {};
        return Padding(
          padding: const EdgeInsets.all(20),
          child: AspectRatio(
            aspectRatio: 85.6 / 54,
            child: Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                gradient: const LinearGradient(
                  colors: [Color(0xFF064E3B), Color(0xFF065F46)],
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('ISTITHOAH CENTER',
                      style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                  const Spacer(),
                  Text((data['name'] ?? '—').toString(),
                      style: const TextStyle(color: Colors.white, fontSize: 18)),
                  Text((data['member_number'] ?? '—').toString(),
                      style: const TextStyle(
                          color: Color(0xFFC9A227),
                          fontSize: 22,
                          fontWeight: FontWeight.bold)),
                  Text((data['rombongan'] ?? '').toString(),
                      style: const TextStyle(color: Colors.white70)),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
