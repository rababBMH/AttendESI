import 'package:admin/core/networking/dio_helper.dart';
import 'package:admin/core/networking/endpoints.dart';
import 'package:admin/features/tableau_board/model/tableau_bord_model.dart';
import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';

class TableauBordApi {
  final DioHelper dioHelper;

  TableauBordApi(this.dioHelper);

  Future<Either<String, CardsModel>> getTableauBord() async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.getTableauBord,
      );

      if (response.statusCode == 200) {
        final data = CardsModel.fromJson(response.data);
        return Right(data);
      }

      return Left("Erreur lors de la récupération du tableau de bord.");
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Veuillez vous reconnecter.");
      }
      if (e.response?.statusCode == 500) {
        return Left("Erreur serveur. Réessayez plus tard.");
      }
      return Left("Erreur réseau. Vérifiez votre connexion.");
    }
  }
  Future<Either<String, List<String>>> getNiveaux() async {
  try {
    final response = await dioHelper.getrequest(
      endpoints: EndPoints.getNiveaux,
    );

    if (response.statusCode == 200) {
      return Right(List<String>.from(response.data));
    }

    return Left("Erreur chargement niveaux");
  } on DioException {
    return Left("Erreur réseau");
  }
}

Future<Either<String, List<String>>> getSpecialites() async {
  try {
    final response = await dioHelper.getrequest(
      endpoints: EndPoints.getSpecialites,
    );

    if (response.statusCode == 200) {
      return Right(List<String>.from(response.data));
    }

    return Left("Erreur chargement spécialités");
  } on DioException {
    return Left("Erreur réseau");
  }
}Future<Either<String, List<ChartModel>>> getChart({
  required String niveau,
  String? specialite,
}) async {
  try {
    final response = await dioHelper.getrequest(
      endpoints: EndPoints.getChart,
      queryParameters: {
        "niveau": niveau,
        if (specialite != null)
          "specialite": specialite,
      },
    );

    if (response.statusCode == 200) {
      final List data = response.data;

      return Right(
        data.map((e) => ChartModel.fromJson(e)).toList(),
      );
    }

    return Left("Erreur chargement chart");
  } on DioException {
    return Left("Erreur réseau");
  }
}
}