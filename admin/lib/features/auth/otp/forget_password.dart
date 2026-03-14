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

class ForgetPassword extends StatefulWidget {
  const ForgetPassword({super.key});

  @override
  State<ForgetPassword> createState() => _ForgetPasswordState();
}

class _ForgetPasswordState extends State<ForgetPassword> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _emailController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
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
            context.go(AppRoutes.otpcode, extra: _emailController.text.trim());
          }
          if (state is ErrorState) {
            ShowSnackBar.showAnimatedSnackDialog(
              context: context,
              message: state.error,
              type: AnimatedSnackBarType.error,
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
                        Center(child: GradientText("Mot de passe oublié ?")),
                        const HeightSpace(35),
                        Text(
                          "Entrer votre adresse e-mail et matricule pour rénitialiser votre mot de passe",
                          style: AppStyles.black25w500.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                          textAlign: TextAlign.center,
                        ),
                        const HeightSpace(142),
                        Text('Email', style: AppStyles.black18w500),
                        const HeightSpace(10),

                        Fields(
                          title: "email@esi-sba.dz",
                          controller: _emailController,
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return "Veuillez entrer votre email";
                            }
                            if (!RegExp(
                              r'^[\w-\.]+@esi-sba\.dz$',
                            ).hasMatch(value)) {
                              return "L'email doit se terminer par @esi-sba.dz";
                            }
                            return null;
                          },
                          isPassword: false,
                        ),

                        const HeightSpace(151),

                        Center(
                          child: isLoading
                              ? Bottons(onPress: () {}, isloading: true)
                              : Bottons(
                                  onPress: () {
                                    if (_formKey.currentState!.validate()) {
                                      context.read<OtpCubit>().sendOtp(
                                        _emailController.text.trim(),
                                      );
                                    }
                                  },
                                  title: "Envoyer",
                                  style: AppStyles.white20w700,
                                ),
                        ),

                        const HeightSpace(27),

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
