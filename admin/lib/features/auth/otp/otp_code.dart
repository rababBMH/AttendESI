import 'package:admin/core/assets/images.dart';
import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/styling/gradient_text.dart';
import 'package:admin/core/utils/snack_bar.dart';
import 'package:admin/core/widgets/Bottons.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:admin/features/auth/otp/cubit/otp_cubit.dart';
import 'package:admin/features/auth/otp/cubit/otp_state.dart';
import 'package:animated_snack_bar/animated_snack_bar.dart';

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:pinput/pinput.dart';

class OtpCode extends StatefulWidget {
  final String email;
  const OtpCode({super.key, required this.email});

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
      body: BlocConsumer<OtpCubit, OtpState>(
        listener: (context, state) {
          if (state is SuccessState) {
            ShowSnackBar.showAnimatedSnackDialog(
              context: context,
              message: state.successMessage,
              type: AnimatedSnackBarType.success,
            );
            context.go(
              '${AppRoutes.resetpassword}?email=${widget.email}&otp=${pinController.text}',
            );
          }
          if (state is ResendOtpSuccessState) {
            ShowSnackBar.showAnimatedSnackDialog(
              context: context,
              message: state.message,
              type: AnimatedSnackBarType.success,
            );
          }
          if (state is ErrorState) {
            ShowSnackBar.showAnimatedSnackDialog(
              context: context,
              message: state.error,
              type: AnimatedSnackBarType.success,
            );
          }
        },
        builder: (context, state) {
          final isLoading = state is LoadingState;

          return Row(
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
                      Center(
                        child: GradientText("Entrer code de vérification"),
                      ),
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
                                text: widget.email, // ✅ show real email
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
                          inputFormatters: [
                            FilteringTextInputFormatter.digitsOnly,
                          ],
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
                            // auto verify when all 6 digits entered
                            context.read<OtpCubit>().verifyOtp(
                              widget.email,
                              pin,
                            );
                          },
                        ),
                      ),

                      const HeightSpace(205),

                      // ── Verify button ─────────────────────────────────────
                      Center(
                        child: isLoading
                            ? Bottons(onPress: () {}, isloading: true)
                            : Bottons(
                                onPress: () {
                                  if (pinController.text.length == 6) {
                                    context.read<OtpCubit>().verifyOtp(
                                      widget.email,
                                      pinController.text,
                                    );
                                  }
                                },
                                title: "Vérifier",
                                style: AppStyles.white20w700.copyWith(
                                  fontSize: 15.sp,
                                ),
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
                                Rect.fromLTWH(
                                  0,
                                  0,
                                  bounds.width,
                                  bounds.height,
                                ),
                              ),
                          child: RichText(
                            textAlign: TextAlign.center,
                            text: TextSpan(
                              children: [
                                TextSpan(
                                  text: " Vous n'avez pas reçu de code ? ",
                                  style: AppStyles.black18w500,
                                ),
                                TextSpan(
                                  text: "Renvoyer le code",
                                  style: AppStyles.gridtext.copyWith(
                                    fontSize: 15.sp,
                                  ),
                                  recognizer: TapGestureRecognizer()
                                    ..onTap = isLoading
                                        ? null
                                        : () {
                                            context.read<OtpCubit>().resendOtp(
                                              widget.email,
                                            );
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
          );
        },
      ),
    );
  }
}
