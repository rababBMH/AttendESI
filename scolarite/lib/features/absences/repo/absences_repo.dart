import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:scolarite/core/networking/dio_helper.dart';
import 'package:scolarite/core/networking/endpoints.dart';
import 'package:scolarite/features/absences/models/absence_models.dart';

class AbsenceApi {
  final DioHelper dioHelper;
  AbsenceApi(this.dioHelper);

  /// =========================
  /// GET FILTRES
  /// =========================
  Future<Either<String, FiltreModel>> getFiltres() async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.absenceFiltres,
      );

      if (response.statusCode == 200) {
        final filtres = FiltreModel.fromJson(response.data);
        return Right(filtres);
      }

      return Left("Erreur lors de la récupération des filtres.");
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Veuillez vous reconnecter.");
      }
      if (e.response?.statusCode == 500) {
        return Left("Erreur serveur. Réessayez plus tard.");
      }
      return Left("Erreur réseau. Vérifiez votre connexion.");
    } catch (e) {
      return Left("Erreur inattendue : ${e.toString()}");
    }
  }

  /// =========================
  /// GET ETUDIANTS (ABSENCE EXAMEN)
  /// =========================
  Future<Either<String, AbsenceModels>> getEtudiantsAbsence({
    required String situation,
    required String matiereId,
    required String salle,
    required String date,
    String? specialite,
    String? search,
  }) async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.absenceEtudiants,
        queryParameters: {
          "situation": situation,
          "matiereId": matiereId,
          "salle": salle,
          "date": date,
          if (specialite != null) "specialite": specialite,
          if (search != null && search.isNotEmpty) "search": search,
        },
      );

      if (response.statusCode == 200) {
        final data = AbsenceModels.fromJson(response.data);
        return Right(data);
      }

      return Left("Erreur lors de la récupération des étudiants.");
    } on DioException catch (e) {
      if (e.response?.statusCode == 400) {
        return Left("Cet examen n'est pas prévu pour aujourd'hui.");
      }
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Veuillez vous reconnecter.");
      }
      if (e.response?.statusCode == 409) {
        return Left("Cette feuille de présence a déja été validée.");
      }
      if (e.response?.statusCode == 404) {
        return Left("Aucun examen trouvé avec ces critères.");
      }
      if (e.response?.statusCode == 500) {
        return Left("Erreur serveur. Réessayez plus tard.");
      }
      return Left("Erreur réseau. Vérifiez votre connexion.");
    } catch (e) {
      return Left("Erreur inattendue : ${e.toString()}");
    }
  }

  Future<Either<String, ValiderAbsenceResponse>> validerAbsences({
    required ValiderAbsenceModel body,
  }) async {
    try {
      final response = await dioHelper.postrequestwhithtoken(
        endpoints: EndPoints.absenceValider,
        data: body.toJson(),
        isTemporary: false,
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        final result = ValiderAbsenceResponse.fromJson(response.data);
        return Right(result);
      }

      return Left("Erreur lors de la validation des absences.");
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Veuillez vous reconnecter.");
      }
      if (e.response?.statusCode == 500) {
        return Left("Erreur serveur. Réessayez plus tard.");
      }
      return Left("Erreur réseau. Vérifiez votre connexion.");
    } catch (e) {
      return Left("Erreur inattendue : ${e.toString()}");
    }
  }
}
