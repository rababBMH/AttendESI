import 'package:admin/core/assets/images.dart';

import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/styling/gradient_text.dart';
import 'package:admin/core/widgets/Bottons.dart';

import 'package:admin/core/widgets/spacing.dart';
import 'package:flutter/gestures.dart';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

import 'package:pinput/pinput.dart';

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
      body: Row(
        children: [
          Expanded(
            flex: 1,
            child: Image.asset(
              Images.splash1,
              fit: BoxFit.fill,
              height: double.infinity,
            ),
          ),

          Expanded(
            flex: 1,

            child: Padding(
              padding: EdgeInsets.only(left: 102.w, right: 102.w),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  HeightSpace(135),
                  Center(child: GradientText("Entrer code de vérification")),
                  const HeightSpace(18),
                  Center(
                    child: RichText(
                      textAlign: TextAlign.center,
                      text: TextSpan(
                        children: [
                          TextSpan(
                            text: "Nous avons envoyé le code à ",
                            style: AppStyles.black25w500.copyWith(
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          TextSpan(
                            text: "email@esi-sba.dz",
                            style: AppStyles.black25w500.copyWith(
                              color: Color(0XFF828282),
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const HeightSpace(149),

                  Center(
                    child: Pinput(
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      length: 6,
                      controller: pinController,
                      focusNode: focusNode,
                      defaultPinTheme: defaultPinTheme,
                      separatorBuilder: (index) => SizedBox(width: 20.w),
                      focusedPinTheme: defaultPinTheme.copyWith(
                        decoration: defaultPinTheme.decoration!.copyWith(
                          border: Border.all(
                            color: Color(0xFF0F6AFA),
                            width: 2,
                          ),
                        ),
                      ),
                      onCompleted: (pin) {
                        //backend here and all verifications
                      },
                    ),
                  ),

                  const HeightSpace(205),
                  Center(
                    child: Bottons(
                      onPress: () {},
                      title: "Vérifier",
                      style: AppStyles.white20w700.copyWith(fontSize: 15.sp),
                    ),
                  ),
                  const HeightSpace(18),
                  Center(
                    child: ShaderMask(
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
                              style: AppStyles.black18w500,
                            ),
                            TextSpan(
                              text: "Renvoyer le code",
                              style: AppStyles.gridtext.copyWith(
                                fontSize: 15.sp,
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
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}




/*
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
                  */