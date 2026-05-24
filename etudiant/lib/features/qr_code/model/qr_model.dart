class ScanRequestModel {
  final int seanceId;
  final double studentLat;
  final double studentLng;

  ScanRequestModel({
    required this.seanceId,
    required this.studentLat,
    required this.studentLng,
  });

  Map<String, dynamic> toJson() => {
    'seanceId': seanceId,
    'studentLat': studentLat,
    'studentLng': studentLng,
  };
}
