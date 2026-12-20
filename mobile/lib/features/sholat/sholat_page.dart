import 'package:flutter/material.dart';

import '../../core/api_client.dart';

/// Jadwal sholat Kemenag — data dari API /prayer-times.
class SholatPage extends StatefulWidget {
  const SholatPage({super.key, required this.api});
  final ApiClient api;
  @override
  State<SholatPage> createState() => _SholatPageState();
}

class _SholatPageState extends State<SholatPage> {
  late final Future<Map<String, dynamic>> _future = widget.api.get('/prayer-times');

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
        if (items.isEmpty) return const Center(child: Text('Jadwal sholat belum tersedia.'));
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
