import 'package:dartz/dartz.dart';
import 'package:prof/core/networking/dio_helper.dart';
import 'package:prof/core/networking/endpoints.dart';

class OtpApi {
  final DioHelper dioHelper;

  OtpApi(this.dioHelper);

  Future<Either<String, String>> sendOtp({required String email}) async {
    try {
      final response = await dioHelper.postrequest(
        endpoints: EndPoints.sendOtp,
        data: {"email": email},
      );
      if (response.statusCode! == 200 || response.statusCode! == 201) {
        return Right("Code envoyé avec succès !");
      } else {
        return Left("Une erreur s'est produite. Veuillez réessayer.");
      }
    } catch (error) {
      return Left("Une erreur s'est produite. Veuillez réessayer.");
    }
  }

  Future<Either<String, String>> resendOtp({required String email}) async {
    try {
      final response = await dioHelper.postrequest(
        endpoints: EndPoints.sendOtp,
        data: {"email": email},
      );
      if (response.statusCode! == 200 || response.statusCode! == 201) {
        return Right("Code renvoyé avec succès !");
      } else {
        return Left(
          "Une erreur s'est produite. Veuillez patienter et réessayer.",
        );
      }
    } catch (error) {
      return Left(
        "Une erreur s'est produite. Veuillez patienter et réessayer.",
      );
    }
  }

  Future<Either<String, String>> verifyOtp({
    required String email,
    required String otp,
  }) async {
    try {
      final response = await dioHelper.postrequest(
        endpoints: EndPoints.verifyOtp,
        data: {"email": email, "otp": otp},
      );
      if (response.statusCode! == 200 || response.statusCode! == 201) {
        return Right("Code vérifié avec succès !");
      } else {
        return Left("Le code est invalide ou a expiré");
      }
    } catch (error) {
      return Left("Le code est invalide ou a expiré");
    }
  }

  Future<Either<String, String>> changepassword({
    required String email,
    required String otp,
    required String newPassword,
  }) async {
    try {
      final response = await dioHelper.postrequest(
        endpoints: EndPoints.changepassword,
        data: {"email": email, "otp": otp, "newPassword": newPassword},
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        return Right("Mot de passe modifié avec succès !");
      } else {
        // Use the message coming from the server (Swagger)
        final errorMessage = response.data['message'] ?? "Erreur inconnue";
        return Left(errorMessage);
      }
    } catch (error) {
      // If it's a 401 error caught by Dio
      return Left("Le code est invalide ou a expiré.");
    }
  }
}
