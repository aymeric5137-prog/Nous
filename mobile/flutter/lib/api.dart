import 'dart:convert';
import 'dart:io';

class Api {
  static const origin = 'https://mind-days.aftech.app';
  final _client = HttpClient()..connectionTimeout = const Duration(seconds: 15);
  Cookie? _session;
  Future<Map<String,dynamic>> get(String path) => _call(path);
  Future<Map<String,dynamic>> post(String path, Map<String,dynamic> data) => _call(path,data);
  Future<Map<String,dynamic>> remove(String path) => _call(path,null,'DELETE');
  Future<void> login(String email, String password) async {
    await _call('/api/login', {'email':email,'password':password});
    if (_session == null) throw Exception('Session non reçue.');
  }
  Future<void> logout() async {
    try { if (_session != null) await _call('/api/logout', {}); }
    finally { _session = null; }
  }
  Future<Map<String,dynamic>> _call(String path, [Map<String,dynamic>? data, String? method]) async {
    final req = await _client.openUrl(method ?? (data == null ? 'GET' : 'POST'), Uri.parse('$origin$path'));
    req.followRedirects = false;
    req.headers.set('Accept','application/json');
    if (_session != null) req.cookies.add(_session!);
    if (data != null || method == 'DELETE') req.headers.set('Origin',origin);
    if (data != null) {
      req.headers.contentType = ContentType.json;
      req.write(jsonEncode(data));
    }
    final res = await req.close().timeout(const Duration(seconds:25));
    final raw = await res.transform(utf8.decoder).join().timeout(const Duration(seconds:25));
    if (res.statusCode < 200 || res.statusCode >= 300) {
      final parsed = jsonDecode(raw);
      throw Exception(parsed is Map && parsed['error'] is String ? parsed['error'] : 'Erreur serveur (${res.statusCode}).');
    }
    final result = jsonDecode(raw);
    if (path == '/recettes-mind-days.json' && result is List) return {'recipes':result};
    if (result is! Map<String,dynamic>) throw Exception('Réponse inattendue.');
    for (final cookie in res.cookies) {
      if (cookie.name == 'nous_session') _session = cookie.value.isEmpty ? null : cookie;
    }
    return result;
  }
  void dispose() { _session = null; _client.close(force:true); }
}
