import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:scolarite/core/networking/dio_helper.dart';
import 'package:scolarite/core/networking/endpoints.dart';
import 'package:scolarite/features/dashboard/models/dashboard_models.dart';


class DashboardRepo {
  final DioHelper dioHelper;

  DashboardRepo(this.dioHelper);

  Future<Either<String, CardsModel>> getDashboard() async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.dashboard,
      );

      if (response.statusCode == 200) {
        final dashboard = CardsModel.fromJson(response.data);
        return Right(dashboard);
      }

      return Left("Erreur lors de la récupération du dashboard.");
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


   /// Récupération du graphique d'absences pour un niveau donné
  Future<Either<String, BarModel>> getGraphiqueAbsences({required String niveau}) async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.graphiqueAbsences, 
         queryParameters: {'niveau': niveau}, 
      );

      if (response.statusCode == 200) {
        final barModel = BarModel.fromJson(response.data);
        return Right(barModel);
      }

      return Left("Erreur lors de la récupération du graphique d'absences.");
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

  Future<Either<String, PieModel>> getGraphiqueJustification({
  required String typeSeance,
}) async {
  try {
    final response = await dioHelper.getrequest(
      endpoints: EndPoints.graphiqueJustification,
      queryParameters: {
        'typeSeance': typeSeance.trim(), // IMPORTANT (évite "EXAMEN ")
      },
    );

    if (response.statusCode == 200) {
      final pieModel = PieModel.fromJson(response.data);
      return Right(pieModel);
    }

    return Left("Erreur lors de la récupération du graphique de justification.");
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
}