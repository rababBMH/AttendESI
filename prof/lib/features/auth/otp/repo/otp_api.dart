import 'dart:developer';

import 'package:dartz/dartz.dart';
import 'package:prof/core/networking/dio_helper.dart';
import 'package:prof/core/networking/endpoints.dart';
import 'package:prof/core/utils/secire_storage.dart';
import 'package:prof/core/utils/service_locator.dart';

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
        final errorMessage =
            response.data['message'] ??
            "Une erreur s'est produite. Veuillez patienter et réessayer";
        return Left(errorMessage);
      }
    } catch (error) {
      return Left(
        "Une erreur s'est produite. Veuillez patienter et réessayer.",
      );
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
        final errorMessage =
            response.data['message'] ??
            "Une erreur s'est produite. Veuillez patienter et réessayer";
        return Left(errorMessage);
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
        await sl<SecureStorage>().setauthtoken(response.data['access_token']);
        return Right("Code vérifié avec succès !");
      } else {
        final errorMessage =
            response.data['message'] ??
            "Une erreur s'est produite. Veuillez patienter et réessayer";
        return Left(errorMessage);
      }
    } catch (error) {
      return Left("Une erreur s'est produite. Veuillez patienter et réessayer");
    }
  }

  Future<Either<String, String>> changepassword({
    required String email,
    required String otp,
    required String newPassword,
  }) async {
    try {
      final String? token = await sl<SecureStorage>().getauthtoken();

      // 2. Call the modified postrequest with the token
      log("Sending Token: $token");
      final response = await dioHelper.postrequestwhithtoken(
        endpoints: EndPoints.changepassword,
        data: {"email": email, "otp": otp, "newPassword": newPassword},
        token: token!,
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        await sl<SecureStorage>().removeauthtoken();
        return const Right("Mot de passe modifié avec succès !");
      } else {
        final errorMessage =
            response.data['message'] ??
            "Une erreur s'est produite. Veuillez patienter et réessayer";
        return Left(errorMessage);
      }
    } catch (error) {
      return const Left(
        "Une erreur s'est produite. Veuillez patienter et réessayer",
      );
    }
  }
}
