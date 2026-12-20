import 'package:flutter/material.dart';

import '../../core/api_client.dart';

class ProfilPage extends StatelessWidget {
  const ProfilPage({super.key, required this.api, required this.onLogout});
  final ApiClient api;
  final VoidCallback onLogout;

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Map<String, dynamic>>(
      future: api.get('/auth/me'),
      builder: (context, snap) {
        final user = (snap.data?['data'] as Map?) ?? const {};
        return ListView(padding: const EdgeInsets.all(20), children: [
          ListTile(title: const Text('Nama'), subtitle: Text((user['name'] ?? '—').toString())),
          ListTile(title: const Text('Email'), subtitle: Text((user['email'] ?? '—').toString())),
          ListTile(title: const Text('Peran'), subtitle: Text((user['role'] ?? '—').toString())),
          const SizedBox(height: 24),
          OutlinedButton(
            onPressed: () async {
              try { await api.post('/auth/logout'); } catch (_) {}
              await api.saveToken(null);
              onLogout();
            },
            child: const Text('Keluar'),
          ),
          const SizedBox(height: 16),
          const Center(child: Text('© Cahaya Cita Foundation.')),
        ]);
      },
    );
  }
}
