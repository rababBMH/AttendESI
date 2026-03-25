import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class ProfileScreen extends StatefulWidget {
  final String cycle;
  final String firstName;
  final String lastName;

  const ProfileScreen({
    super.key,
    this.cycle = "Supérieur",
    this.firstName = "Djamel",
    this.lastName = "Bensaber",
  });

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 26.h),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Profil", style: AppStyles.blueBBw800),
                HeightSpace(150),
                Center(
                  child: Container(
                    width: 480.w,
                    height: 590.h,
                    decoration: BoxDecoration(
                      color: Color(0xffDCECFF),
                      border: Border.all(color: const Color(0xff1351FE)),
                      borderRadius: BorderRadius.circular(26.r),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        HeightSpace(70),
                        Container(
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withOpacity(0.2),
                                blurRadius: 2,
                                offset: const Offset(1, 4),
                              ),
                            ],
                          ),
                          child: CircleAvatar(
                            radius: 70.r,
                            backgroundColor: const Color(0xFFEFF3F8),
                            child: ClipOval(
                              child: Image.asset(
                                Images.profil2,
                                fit: BoxFit.cover,
                              ),
                            ),
                          ),
                        ),
                        HeightSpace(20),
                        Text(
                          '${widget.firstName} ${widget.lastName}',
                          style: AppStyles.blueDBw800.copyWith(fontSize: 21.sp),
                        ),

                        HeightSpace(40),

                        Container(
                          height: 50.h,
                          width: 350.w,
                          decoration: BoxDecoration(
                            border: Border.all(color: const Color(0xff123A7A)),
                            borderRadius: BorderRadius.circular(17.r),
                          ),
                          alignment: Alignment.center,
                          child: Text(
                            "Service de scolarité - Cycle ${widget.cycle}",
                            style: AppStyles.black45Bold,
                          ),
                        ),
                        HeightSpace(40),
                        Text(
                          "École Supérieure d'Informatique – ESI",
                          style: AppStyles.black45Bold,
                        ),
                        HeightSpace(40),
                        Container(
                          height: 40.h,
                          width: 80.w,
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(15.r),
                            color: Color(0xff95CD9B),
                          ),
                          child: Center(
                            child: Text(
                              "Actif",
                              style: AppStyles.black45Bold.copyWith(
                                color: Color(0xff075C0E),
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
          ),
        ],
      ),
    );
  }
}
