/*import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:prof/core/networking/dio_helper.dart';
import 'package:prof/core/networking/endpoints.dart';
import 'package:prof/features/planning/models/planning_model.dart';

class PlanningRepo {
  final DioHelper dio;
  PlanningRepo(this.dio);

  /// Fonction interne générique pour récupérer les données de planning
  Future<Either<String, List<PlanningModel>>> _getPlanning(
    String endpoint,
  ) async {
    try {
      final response = await dio.getrequest(endpoints: endpoint);

      if (response.statusCode == 200) {
        // Assurer que la data est bien une liste
        final List<PlanningModel> data = PlanningModel.fromList(response.data);
        return Right(data);
      }

      return Left("Une erreur inattendue est survenue");
    } on DioException catch (e) {
      // Sécuriser l'accès à message
      final String message = (e.response?.data is Map)
          ? e.response?.data['message'] ?? "Problème de connexion serveur"
          : "Problème de connexion serveur";
      return Left(message);
    } catch (_) {
      return Left("Une erreur inattendue est survenue");
    }
  }

  /// Récupérer l'emploi du temps normal
  Future<Either<String, List<PlanningModel>>> getMySchedule() {
    //return _getPlanning(EndPoints.mySchedule);
    return ;
  }

  /// Récupérer les examens
  Future<Either<String, List<PlanningModel>>> getMyExams() {
    // return _getPlanning(EndPoints.myExams);
  }

  /// Récupérer les examens de remplacement
  Future<Either<String, List<PlanningModel>>> getMyExamsRemplacement() {
    // return _getPlanning(EndPoints.myExamsRemplacement);
  }
}
*/
