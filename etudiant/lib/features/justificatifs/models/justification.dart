class Justification {
  final int id;
  final String matiere;
  final DateTime dateAbsence;
  final String typeJustification;
  final String status;
  final DateTime createdAt;
  final String raison;

  Justification({
    required this.id,
    required this.matiere,
    required this.dateAbsence,
    required this.typeJustification,
    required this.status,
    required this.createdAt,
    required this.raison,
  });

  // --- FIX 1: Factory for a SINGLE object ---
  factory Justification.fromJson(Map<String, dynamic> json) {
    return Justification(
      id: json['id'] ?? 0, // Default to 0 if null
      matiere: json['matiere'] ?? 'Unknown',
      // Use tryParse to prevent crashes if the date string is broken
      dateAbsence:
          DateTime.tryParse(json['dateAbsence'] ?? '') ?? DateTime.now(),
      typeJustification: json['typeJustification'] ?? '',
      status: json['status'] ?? 'PENDING',
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
      raison: json['raison'] ?? '',
    );
  }

  // --- FIX 2: Static method to handle the LIST ---
  // This allows you to call Justification.fromList(response.data)
  static List<Justification> fromList(dynamic jsonData) {
    if (jsonData is List) {
      return jsonData.map((item) => Justification.fromJson(item)).toList();
    }
    return [];
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'matiere': matiere,
      'dateAbsence': dateAbsence.toIso8601String(),
      'typeJustification': typeJustification,
      'status': status,
      'createdAt': createdAt.toIso8601String(),
      'raison': raison,
    };
  }
}
