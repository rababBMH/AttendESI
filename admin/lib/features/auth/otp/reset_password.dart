import 'package:admin/core/assets/images.dart';
import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/styling/gradient_text.dart';
import 'package:admin/core/utils/snack_bar.dart';
import 'package:admin/core/widgets/Bottons.dart';
import 'package:admin/core/widgets/fields.dart';
import 'package:admin/core/widgets/outlined_bottom.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:admin/features/auth/otp/cubit/otp_cubit.dart';
import 'package:admin/features/auth/otp/cubit/otp_state.dart';
import 'package:animated_snack_bar/animated_snack_bar.dart';

import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';

class ResetPassword extends StatefulWidget {
  final String email;
  final String otp;
  const ResetPassword({super.key, required this.email, required this.otp});

  @override
  State<ResetPassword> createState() => _ResetPasswordState();
}

class _ResetPasswordState extends State<ResetPassword> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _passwordController = TextEditingController();
  final TextEditingController _confirmPasswordController =
      TextEditingController();

  @override
  void dispose() {
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: BlocConsumer<OtpCubit, OtpState>(
        listener: (context, state) {
          if (state is SuccessState) {
            ShowSnackBar.showAnimatedSnackDialog(
              context: context,
              message: state.successMessage,
              type: AnimatedSnackBarType.success,
            );
            context.go(AppRoutes.login);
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
                  child: Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        HeightSpace(135),
                        Center(
                          child: GradientText(
                            "Rénitialiser votre mot de passe",
                          ),
                        ),
                        const HeightSpace(35),
                        Center(
                          child: Text(
                            "le mot de passe doit étre différent de l'ancien",
                            style: AppStyles.black25w500.copyWith(
                              fontWeight: FontWeight.w600,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ),
                        const HeightSpace(142),
                        Center(
                          child: Fields(
                            isPassword: true,
                            title: "Nouveau mot de passe",
                            controller: _passwordController,
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return "Mot de passe requis";
                              }
                              if (value.length < 8) return "Trop court (min 8)";
                              return null;
                            },
                          ),
                        ),
                        const HeightSpace(44),
                        Center(
                          child: Fields(
                            isPassword: true,
                            title: "Confirmer le mot de passe",
                            controller: _confirmPasswordController,
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return "Champs requis";
                              }
                              if (value != _passwordController.text) {
                                return "Les mots de passe ne correspondent pas";
                              }
                              return null;
                            },
                          ),
                        ),
                        HeightSpace(137),

                        // ── Continue button ───────────────────────────────
                        Center(
                          child: isLoading
                              ? Bottons(onPress: () {}, isloading: true)
                              : Bottons(
                                  onPress: () {
                                    if (_formKey.currentState!.validate()) {
                                      context.read<OtpCubit>().changepassword(
                                        widget.email,
                                        widget.otp,
                                        _passwordController.text,
                                      );
                                    }
                                  },
                                  title: "Continue",
                                  style: AppStyles.white20w700,
                                ),
                        ),

                        HeightSpace(27),

                        // ── Cancel button ─────────────────────────────────
                        Center(
                          child: myOutlinedBottom(
                            onPress: isLoading ? () {} : () => context.pop(),
                            title: "Annuler",
                          ),
                        ),
                      ],
                    ),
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
