import 'package:flutter/material.dart';

import '../../core/api_client.dart';

/// Jadwal kurikulum 10 agenda — data dari API /portal/jadwal.
class JadwalPage extends StatefulWidget {
  const JadwalPage({super.key, required this.api});
  final ApiClient api;
  @override
  State<JadwalPage> createState() => _JadwalPageState();
}

class _JadwalPageState extends State<JadwalPage> {
  late final Future<Map<String, dynamic>> _future = widget.api.get('/portal/jadwal');

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Map<String, dynamic>>(
      future: _future,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snap.hasError) {
          return Center(child: Padding(
            padding: const EdgeInsets.all(24),
            child: Text('${snap.error}', textAlign: TextAlign.center),
          ));
        }
        final data = snap.data?['data'];
        final items = data is List ? data : const [];
        if (items.isEmpty) return const Center(child: Text('Belum ada jadwal terdekat.'));
        return ListView.builder(
          itemCount: items.length,
          itemBuilder: (context, i) {
            final item = items[i];
            final title = item is Map
                ? (item['title'] ?? item['name'] ?? item['label'] ?? '—').toString()
                : item.toString();
            final subtitle = item is Map
                ? (item['subtitle'] ?? item['starts_at'] ?? item['status'] ?? '').toString()
                : '';
            return ListTile(title: Text(title), subtitle: Text(subtitle));
          },
        );
      },
    );
  }
}
