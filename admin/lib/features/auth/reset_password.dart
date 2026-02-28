import 'package:admin/core/assets/images.dart';
import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/styling/gradient_text.dart';
import 'package:admin/core/widgets/Bottons.dart';
import 'package:admin/core/widgets/fields.dart';

import 'package:admin/core/widgets/outlined_bottom.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class ResetPassword extends StatefulWidget {
  const ResetPassword({super.key});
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
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    HeightSpace(135),
                    Center(
                      child: GradientText("Rénitialiser votre mot de passe"),
                    ),
                    const HeightSpace(35),
                    Center(
                      child: Text(
                        "le mot de passe doit étre différent de l’ancien",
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
                          if (value == null || value.isEmpty)
                            return "Champs requis";

                          if (value != _passwordController.text) {
                            return "Les mots de passe ne correspondent pas";
                          }
                          return null;
                        },
                      ),
                    ),
                    HeightSpace(137),
                    Center(
                      child: Bottons(
                        onPress: () {
                          if (_formKey.currentState!.validate()) {
                            Navigator.of(
                              context,
                            ).pushNamed(AppRoutes.forgetpassword);
                          }
                        },
                        title: "Continue",
                        style: AppStyles.white20w700,
                      ),
                    ),
                    HeightSpace(27),
                    Center(
                      child: myOutlinedBottom(
                        onPress: () {
                          if (_formKey.currentState!.validate()) {
                            Navigator.of(
                              context,
                            ).pushNamed(AppRoutes.forgetpassword);
                          }
                        },
                        title: "Annuler",
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
