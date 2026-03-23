import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:scolarite/core/styling/app_colors.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int selectedIndex = 0;

  final List<String> menuItems = [
    "Tableau de Bord",
    "Justificatifs",
    "Planning",
    "Profile",
    "Contacter Admin",
  ];

  final List<String> menuImages = [
    "assets/icons/dashboard.png",
    "assets/icons/document.png",
    "assets/icons/calendar.png",
    "assets/icons/user.png",
    "assets/icons/mail.png",
  ];

  Widget getPage() {
    switch (selectedIndex) {
      case 0:
        return const Center(child: Text("Tableau de Bord"));
      case 1:
        return const Center(child: Text("Justificatifs"));
      case 2:
        return const Center(child: Text("Planning"));
      case 3:
        return const Center(child: Text("Profile"));
      case 4:
        return const Center(child: Text("Contacter Admin"));
      default:
        return const Center(child: Text("Page"));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xffFAFCFE),
      body: Row(
        children: [
          // SIDEBAR
          Container(
            width: 220.w,
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFFDCE8F7), Color(0xFFBFD4F2)],
                begin: Alignment.topRight,
                end: Alignment.bottomLeft,
              ),
            ),
            child: Column(
              children: [
                HeightSpace(32),
                // Title
                ShaderMask(
                  shaderCallback: (bounds) => const LinearGradient(
                    colors: [Color(0xFF96BAE4), Color(0xFF0969BB)],
                    begin: Alignment.centerLeft,
                    end: Alignment.centerRight,
                  ).createShader(bounds),
                  child: Text(
                    "Service de scolarité",
                    style: GoogleFonts.poppins(
                      fontSize: 18.sp,
                      fontWeight: FontWeight.w700, // Bold
                      color: Colors.white,
                    ),
                  ),
                ),
                HeightSpace(60),

                // MENU
                Expanded(
                  child: ListView.builder(
                    itemCount: menuItems.length,
                    itemBuilder: (context, index) {
                      final isSelected = selectedIndex == index;

                      return Padding(
                        padding: EdgeInsets.only(
                          top: 10.h,
                          bottom: 10.h,
                          left: 15.w,
                        ),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(12.r),
                          onTap: () {
                            setState(() {
                              selectedIndex = index;
                            });
                          },
                          child: Container(
                            padding: EdgeInsets.symmetric(
                              horizontal: 12.w,
                              vertical: 18.h,
                            ),
                            decoration: BoxDecoration(
                              color: isSelected
                                  ? Color(0xffFAFCFE)
                                  : Colors.transparent,
                              borderRadius: BorderRadius.only(
                                topLeft: Radius.circular(20.r),
                                topRight: Radius.circular(0.r),
                                bottomLeft: Radius.circular(5.r),
                                bottomRight: Radius.circular(15.r),
                              ),
                            ),
                            child: Row(
                              children: [
                                Image.asset(
                                  menuImages[index],
                                  width: 22.w,
                                  height: 22.h,
                                  color: isSelected
                                      ? Colors.blue
                                      : AppColors.black45,
                                ),
                                WidthSpace(12),
                                Text(
                                  menuItems[index],
                                  style: GoogleFonts.poppins(
                                    fontSize: 12.sp,
                                    fontWeight: FontWeight.w700,
                                    color: isSelected
                                        ? Colors.blue
                                        : AppColors.black45,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),

                // LOGOUT
                Padding(
                  padding: EdgeInsets.only(bottom: 100.h, left: 30.w),
                  child: InkWell(
                    onTap: () {
                      // action déconnexion
                    },
                    child: Row(
                      children: [
                        Icon(Icons.logout_rounded, color: AppColors.red),
                        WidthSpace(10),
                        Text(
                          "Déconnexion",
                          style: TextStyle(
                            color: AppColors.red,
                            fontWeight: FontWeight.w700,
                            fontSize: 14.sp,
                            fontFamily: 'Inter',
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),

          // CONTENT AREA
          Expanded(
            child: Container(
              padding: const EdgeInsets.all(20),
              child: getPage(),
            ),
          ),
        ],
      ),
    );
  }
}
