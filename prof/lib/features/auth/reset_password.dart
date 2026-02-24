import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_svg/svg.dart';
import 'package:go_router/go_router.dart';
import 'package:prof/core/assets/images.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/core/styling/app_styles.dart';
import 'package:prof/core/widgets/Bottons.dart';
import 'package:prof/core/widgets/fields.dart';
import 'package:prof/core/widgets/outlined_bottom.dart';
import 'package:prof/core/widgets/spacing.dart';

class ResetPassword extends StatefulWidget {
  const ResetPassword({super.key});

  @override
  State<ResetPassword> createState() => _ResetPasswordState();
}

class _ResetPasswordState extends State<ResetPassword> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          child: Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w),
            child: Center(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  HeightSpace(22),
                  SvgPicture.asset(Images.logo, height: 200.h, width: 311.w),
                  FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      "Rénitialiser votre mot de passe",
                      style: AppStyles.gridtext,
                      textAlign: TextAlign.center,
                    ),
                  ),
                  HeightSpace(7),
                  Text(
                    "le mot de passe doit étre différent de l’ancien",
                    style: AppStyles.black15w600,
                    textAlign: TextAlign.center,
                  ),
                  HeightSpace(115),
                  Fields(isPassword: true, title: "Nouveau mot de passe"),
                  HeightSpace(30),
                  Fields(isPassword: true, title: "Nouveau mot de passe"),
                  HeightSpace(160),
                  Bottons(
                    title: "continuer",
                    textstyle: AppStyles.white24w700.copyWith(fontSize: 15.sp),
                    onPress: () {
                      // context.push(AppRoutes.otpcode);
                    },
                  ),
                  HeightSpace(21),
                  myOutlinedBottom(
                    onPress: () {
                      context.push(AppRoutes.login);
                    },
                    title: "annuler",
                    textstyle: AppStyles.white24w700.copyWith(
                      fontSize: 15.sp,
                      color: Color(0xFF12A6F1),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
