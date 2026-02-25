 /*  
 import 'package:admin/core/assets/images.dart';
import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/styling/app_styles.dart';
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
                    Text("Mot de passe oublié ?", style: AppStyles.gridtext),
                    HeightSpace(32),
                    Text(
                      "Entrer votre adresse e-mail et matricule pour rénitialiser votre mot de passe",
                      style: AppStyles.black15w600,
                      textAlign: TextAlign.center,
                    ),
                    HeightSpace(60),
                    Align(
                      alignment: Alignment.centerLeft,
                      child: Text("Email", style: AppStyles.black13w500),
                    ),
                    HeightSpace(9),

                    Fields(
                      isPassword: false,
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
                    ),
                    HeightSpace(214),
                    Bottons(
                      title: "continuer",
                      textstyle: AppStyles.white24w700.copyWith(
                        fontSize: 15.sp,
                      ),
                      onPress: () {
                        if (_formKey.currentState!.validate()) {
                          context.push(AppRoutes.otpcode);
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
} */
