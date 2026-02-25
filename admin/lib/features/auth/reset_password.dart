/*/

import 'package:admin/core/assets/images.dart';
import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/widgets/Bottons.dart';
import 'package:admin/core/widgets/fields.dart';
import 'package:admin/core/widgets/outlined_bottom.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_svg/svg.dart';
import 'package:go_router/go_router.dart';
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
      body: SafeArea(
        child: SingleChildScrollView(
          child: Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w),
            child: Center(
           
              child: Form(
                key: _formKey,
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

                    Fields(
                      isPassword: true,
                      title: "Nouveau mot de passe",
                      controller: _passwordController,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return "Champs requis";
                        }
                        if (value.length < 8) return "Minimum 8 caractères";
                        return null;
                      },
                    ),
                    HeightSpace(30),

                    Fields(
                      isPassword: true,
                      title: "Confirmer le mot de passe",
                      controller: _confirmPasswordController,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return "Champs requis";
                        }
                        // This checks if the two passwords match
                        if (value != _passwordController.text) {
                          return "Les mots de passe ne correspondent pas";
                        }
                        return null;
                      },
                    ),
                    HeightSpace(160),
                    Bottons(
                      title: "continuer",
                      textstyle: AppStyles.white24w700.copyWith(
                        fontSize: 15.sp,
                      ),
                      onPress: () {
                        if (_formKey.currentState!.validate()) {
                          print("Password reset success!");
                        }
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
                        color: const Color(0xFF12A6F1),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
*/
