import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_svg/svg.dart';
import 'package:go_router/go_router.dart';
import 'package:prof/core/assets/images.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/core/styling/app_styles.dart';
import 'package:prof/core/widgets/Bottons.dart';
import 'package:prof/core/widgets/fields.dart';
import 'package:prof/core/widgets/spacing.dart';

class Login extends StatefulWidget {
  const Login({super.key});

  @override
  State<Login> createState() => _LoginState();
}

class _LoginState extends State<Login> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Container(
          // This creates the gradient background across the whole screen
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.centerLeft,
              end: Alignment.centerRight,
              colors: [Color(0xFF0276FE), Color(0xFF00B4EE)],
            ),
          ),
          child: Stack(
            children: [
              Positioned(
                top: 58.h,
                left: 0,
                right: 0,
                child: Text(
                  'Bienvenu!',
                  textAlign: TextAlign.center,
                  style: AppStyles.white24w600,
                ),
              ),
              Positioned(
                top: 150.h,
                bottom: 0,
                left: 0,
                right: 0,
                child: Container(
                  width: double.infinity,
                  decoration: const BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.vertical(
                      top: Radius.circular(40),
                    ),
                  ),
                  child: Padding(
                    padding: EdgeInsets.symmetric(horizontal: 30.w),
                    child: SingleChildScrollView(
                      child: Column(
                        children: [
                          SvgPicture.asset(
                            Images.logo,
                            height: 239.h,
                            width: 329.w,
                          ),
                          HeightSpace(27),
                          Align(
                            alignment: Alignment.centerLeft,
                            child: Text("Email", style: AppStyles.black13w500),
                          ),
                          HeightSpace(9),
                          Fields(isPassword: false, title: "email@esi-sba.dz"),
                          HeightSpace(30),
                          Align(
                            alignment: Alignment.centerLeft,
                            child: Text(
                              "Mot de passe",
                              style: AppStyles.black13w500,
                            ),
                          ),
                          HeightSpace(9),
                          Fields(
                            isPassword: true,
                            title: "entrer votre mot de passe",
                          ),
                          HeightSpace(39),
                          InkWell(
                            child: Text(
                              "Mot de passe oublié ?",
                              style: AppStyles.black15w600.copyWith(
                                fontSize: 14.sp,
                                color: Color(0xFF357AE9),
                              ),
                            ),
                          ),
                          HeightSpace(80),
                          Bottons(
                            title: "Se connecter",
                            textstyle: AppStyles.white24w700.copyWith(
                              fontSize: 15.sp,
                            ),
                            onPress: () {
                              context.push(AppRoutes.forgetpassword);
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
