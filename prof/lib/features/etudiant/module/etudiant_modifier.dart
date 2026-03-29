class EtudiantModifier {
  final String authId;
  final String nomComplet;
  String status; // mutable si tu veux changer "INDEFINI" après

  EtudiantModifier({
    required this.authId,
    required this.nomComplet,
    required this.status,
  });

  // Factory pour créer un objet depuis un JSON
  factory EtudiantModifier.fromJson(Map<String, dynamic> json) {
    return EtudiantModifier(
      authId: json['authId'] as String,
      nomComplet: json['nomComplet'] as String,
      status: json['status'] as String,
    );
  }

  // Méthode pour convertir l'objet en JSON
  Map<String, dynamic> toJson() {
    return {'authId': authId, 'nomComplet': nomComplet, 'status': status};
  }
}
