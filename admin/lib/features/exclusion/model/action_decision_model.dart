class ActionDecisionModel {
  final String studentAuthId;
  final int matiereId;
  final String status; 

  ActionDecisionModel({
    required this.studentAuthId,
    required this.matiereId,
    required this.status,
  });

  factory ActionDecisionModel.fromJson(Map<String, dynamic> json) {
    return ActionDecisionModel(
      studentAuthId: json['studentAuthId'] as String? ?? '',
      matiereId: json['matiereId'] as int? ?? 0,
      status: json['status'] as String? ?? '',
    );
  }
}