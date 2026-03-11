import 'dart:developer';

import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/utils/service_locator.dart';
import 'package:etudiant/core/widgets/Bottons.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/justificatifs/repo/justificatis_repo.dart';
import 'package:etudiant/features/justificatifs/widgets/justification_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';

class Justificatifs extends StatefulWidget {
  const Justificatifs({super.key});

  @override
  State<Justificatifs> createState() => _JustificatifsState();
}

class _JustificatifsState extends State<Justificatifs> {
  final List<Map<String, String>> justificatifsData = [
    {
      "title": "Algorithmique",
      "date": "01/02/2026",
      "type": "Séance Normal",
      "reason": "Raison médicale",
      "status": "Validé",
      "submissionDate": "01/02/2026",
    },
    {
      "title": "Algorithmique",
      "date": "01/02/2026",
      "type": "Séance Normal",
      "reason": "Raison médicale",
      "status": "Réfuser",
      "submissionDate": "01/02/2026",
    },
    {
      "title": "Algorithmique",
      "date": "01/02/2026",
      "type": "Examen",
      "reason": "Raison Familiale",
      "status": "En attente",
      "submissionDate": "01/02/2026",
    },
  ];
  @override
  void initState() {
    super.initState();

    testJustificationFetch();
  }

  void testJustificationFetch() async {
    final repo = sl<JustificatifsRepo>();
    final result = await repo.getProducts();

    result.fold((errorMessage) => log('❌ TEST FAILED: $errorMessage'), (
      justifications,
    ) {
      log('✅ TEST SUCCESS');
      log('Items found: ${justifications.length}');
      if (justifications.isNotEmpty) {
        log('First Item: ${justifications.first.matiere}');
      }
    });
  }

  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("Suivi des justificatifs", style: AppStyles.blueA20w700),
        centerTitle: true,
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        toolbarHeight: 80.h,
        automaticallyImplyLeading: false,
      ),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: 14.w),
          child: Column(
            children: [
              HeightSpace(16),

              Expanded(
                child: ListView.builder(
                  itemCount: justificatifsData.length + 1,
                  physics: const BouncingScrollPhysics(),
                  itemBuilder: (context, index) {
                    if (index == justificatifsData.length) {
                      return Padding(
                        padding: EdgeInsets.symmetric(
                          vertical: 20.h,
                          horizontal: 26.w,
                        ),
                        child: Bottons(
                          textstyle: AppStyles.white15w700.copyWith(
                            fontSize: 15.sp,
                          ),
                          title: "Nouveau justificatif",
                          onPress: () {
                            context.pushNamed(AppRoutes.soumettrejustificatif);
                          },
                        ),
                      );
                    }

                    final item = justificatifsData[index];
                    return Padding(
                      padding: EdgeInsets.only(bottom: 16.h),
                      child: JustificationCard(
                        title: item['title']!,
                        date: item['date']!,
                        type: item['type']!,
                        reason: item['reason']!,
                        status: item['status']!,
                        submissionDate: item['submissionDate']!,
                        onPressmodifier: () {},
                        onPresssupprimer: () {},
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
