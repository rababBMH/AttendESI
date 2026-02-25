import 'package:admin/core/assets/images.dart';
import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/widgets/Bottons.dart';
import 'package:admin/core/widgets/fields.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_svg/svg.dart';
import 'package:go_router/go_router.dart';

class Login extends StatefulWidget {
  const Login({super.key});

  @override
  State<Login> createState() => _LoginState();
}

class _LoginState extends State<Login> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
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
              Images.logo,
              fit: BoxFit.fill,
              height: double.infinity,
            ),
          ),
          Expanded(
            flex: 1,
            child: Center(
              child: Column(
                children: [
                  const HeightSpace(135),
                  Text("Bienvenue", style: AppStyles.gridtext),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
