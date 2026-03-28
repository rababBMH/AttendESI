import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:prof/core/networking/dio_helper.dart';
import 'package:prof/core/networking/endpoints.dart';

class MarquerAbsenceApi {
  final DioHelper dio;
  MarquerAbsenceApi(this.dio);
  Future<Either<String, List<String>>> fetchnniveaux() async {
    try {
      final response = await dio.getrequest(endpoints: EndPoints.niveau);
      if (response.statusCode == 200) {
        final List data = response.data;
        final List<String> niveaux = data.map((e) => e.toString()).toList();
        return Right(niveaux);
      }
      return Left("Une erreur inattendue est survenue");
    } on DioException catch (e) {
      final serverMessage =
          e.response?.data['message'] ?? "Une erreur inattendue est survenue";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }

  Future<Either<String, List<String>>> fetchspecialites() async {
    try {
      final response = await dio.getrequest(endpoints: EndPoints.specialite);
      if (response.statusCode == 200) {
        final List data = response.data;
        final List<String> niveaux = data.map((e) => e.toString()).toList();
        return Right(niveaux);
      }
      return Left("Une erreur inattendue est survenue");
    } on DioException catch (e) {
      final serverMessage =
          e.response?.data['message'] ?? "Une erreur inattendue est survenue";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }

  Future<Either<String, List<String>>> fetchGroupe({
    required String niveau,
    required String specialite,
  }) async {
    try {
      final response = await dio.getrequest(
        endpoints: "${EndPoints.groupe}/$niveau",
        queryParameters: {"specialite": specialite},
      );

      if (response.statusCode == 200) {
        final List groupesList = response.data;
        final List<String> groupes = groupesList
            .map((e) => e.toString())
            .toList();
        return Right(groupes);
      }

      return Left("Une erreur inattendue est survenue");
    } on DioException catch (e) {
      final serverMessage =
          e.response?.data['message'] ?? "Une erreur inattendue est survenue";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }

  Future<Either<String, List<String>>> fetchModule({
    required String niveau,
    required String specialite,
    required String groupe,
  }) async {
    try {
      final response = await dio.getrequest(
        endpoints: "${EndPoints.module}/$groupe",
        queryParameters: {"specialite": specialite, "niveau": niveau},
      );

      if (response.statusCode == 200) {
        final List groupesList = response.data;
        final List<String> groupes = groupesList
            .map((e) => e.toString())
            .toList();
        return Right(groupes);
      }

      return Left("Une erreur inattendue est survenue");
    } on DioException catch (e) {
      final serverMessage =
          e.response?.data['message'] ?? "Une erreur inattendue est survenue";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }
}
