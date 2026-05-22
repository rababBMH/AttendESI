class SeuilConfigModel {
  final bool success;
  final String message;
  final int newSeuil;
  final String newMethode;

  SeuilConfigModel({
    required this.success,
    required this.message,
    required this.newSeuil,
    required this.newMethode,
  });

  factory SeuilConfigModel.fromJson(Map<String, dynamic> json) {
    return SeuilConfigModel(
      success: json['success'] as bool,
      message: json['message'] as String,
      newSeuil: json['newSeuil'] as int,
      newMethode: json['newMethode'] as String,
    );
  }
}