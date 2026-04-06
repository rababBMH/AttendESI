class NotifModel {
  int? total;
  int? nbNonLus;
  List<Message>? messages;

  NotifModel({
    this.total,
    this.nbNonLus,
    this.messages,
  });

  factory NotifModel.fromJson(Map<String, dynamic> json) {
    return NotifModel(
      total: json['total'] ?? 0,
      nbNonLus: json['nb_non_lus'] ?? 0,
      messages: (json['messages'] as List<dynamic>?)
              ?.map((e) => Message.fromJson(e))
              .toList() ??
          [],
    );
  }
}

class Message {
  int? id;
  String? nom;
  String? prenom;
  String? sujet;
  String? description;
  List<dynamic>? fileUrls;
  String? statut;
  String? user;
  DateTime? createdAt;

  Message({
    this.id,
    this.nom,
    this.prenom,
    this.sujet,
    this.description,
    this.fileUrls,
    this.statut,
    this.user,
    this.createdAt,
  });

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['id'] ?? 0,
      nom: json['nom'] ?? '',
      prenom: json['prenom'] ?? '',
      sujet: json['sujet'] ?? '',
      description: json['description'] ?? '',
      fileUrls: json['file_urls'] ?? [],
      statut: json['statut'] ?? '',
      user: json['user'] ?? '',
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'])
          : null,
    );
  }
}