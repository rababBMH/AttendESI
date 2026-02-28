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
import 'package:flutter_svg/flutter_svg.dart';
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
                    const HeightSpace(30),
                    Text('Mot de passe', style: AppStyles.black18w500),
                    const HeightSpace(151),
                    Center(
                      child: Bottons(
                        onPress: () {
                          if (_formKey.currentState!.validate()) {
                            Navigator.of(
                              context,
                            ).pushNamed(AppRoutes.forgetpassword);
                          }
                        },
                        title: "Se connecter",
                        style: AppStyles.white20w700,
                      ),
                    ),
                    Center(
                      child: myOutlinedBottom(
                        onPress: () {
                          if (_formKey.currentState!.validate()) {
                            Navigator.of(
                              context,
                            ).pushNamed(AppRoutes.forgetpassword);
                          }
                        },
                        title: "Se connecter",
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
