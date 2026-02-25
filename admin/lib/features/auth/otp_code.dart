/*  

import 'package:admin/core/assets/images.dart';
import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/widgets/Bottons.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_svg/svg.dart';
import 'package:go_router/go_router.dart';


import 'package:pinput/pinput.dart'; // Make sure to import this

class OtpCode extends StatefulWidget {
  const OtpCode({super.key});

  @override
  State<OtpCode> createState() => _OtpCodeState();
}

class _OtpCodeState extends State<OtpCode> {
  final pinController = TextEditingController();
  final focusNode = FocusNode();

  @override
  void dispose() {
    pinController.dispose();
    focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // Styling the OTP boxes
    final defaultPinTheme = PinTheme(
      width: 50.w,
      height: 60.h,
      textStyle: TextStyle(
        fontSize: 22.sp,
        color: const Color(0xFF0F6AFA),
        fontWeight: FontWeight.bold,
      ),
      decoration: BoxDecoration(
        color: Color(0xFFE4EEFA),
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: const Color(0xFF0F6AFA).withOpacity(0.4)),
      ),
    );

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
                  Text(
                    "Entrer code de vérification",
                    style: AppStyles.gridtext,
                  ),
                  HeightSpace(32),
                  RichText(
                    textAlign: TextAlign.center,
                    text: TextSpan(
                      children: [
                        TextSpan(
                          text: "Nous avons envoyé le code à ",
                          style: AppStyles.black15w600,
                        ),
                        TextSpan(
                          text: "email@esi-sba.dz",
                          style: AppStyles.black15w600.copyWith(
                            color: Color(0XFF828282),
                          ),
                        ),
                      ],
                    ),
                  ),
                  HeightSpace(62),
                  // pinput widget
                  Pinput(
                    keyboardType: TextInputType.number,
                    inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                    length: 6,
                    controller: pinController,
                    focusNode: focusNode,
                    defaultPinTheme: defaultPinTheme,
                    separatorBuilder: (index) => SizedBox(width: 20.w),
                    focusedPinTheme: defaultPinTheme.copyWith(
                      decoration: defaultPinTheme.decoration!.copyWith(
                        border: Border.all(color: Color(0xFF0F6AFA), width: 2),
                      ),
                    ),
                    onCompleted: (pin) {
                      //backend here and all verifications
                    },
                  ),
                  const HeightSpace(302),
                  Bottons(
                    title: "Vérifier",
                    textstyle: AppStyles.white24w700.copyWith(fontSize: 15.sp),
                    onPress: () {
                      context.push(AppRoutes.resetpassword);
                    },
                  ),
                  const HeightSpace(15),
                  ShaderMask(
                    shaderCallback: (bounds) =>
                        LinearGradient(
                          colors: [Color(0xFF125CFD), Color(0xFF06A5F1)],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ).createShader(
                          Rect.fromLTWH(0, 0, bounds.width, bounds.height),
                        ),
                    child: RichText(
                      textAlign: TextAlign.center,
                      text: TextSpan(
                        children: [
                          TextSpan(
                            text: " Vous n’avez pas reçu de code ? ",
                            style: AppStyles.black15w600,
                          ),
                          TextSpan(
                            text: "Renvoyer le code",
                            style: AppStyles.gridtext.copyWith(
                              fontSize: 15.sp,
                              color: Colors.white,
                              decoration: TextDecoration.underline,
                            ),
                            recognizer: TapGestureRecognizer()
                              ..onTap = () {
                                //print("Resend clicked");
                              },
                          ),
                        ],
                      ),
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
}*/
