import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/Bottons.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/justificatifs/widgets/justification_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class Justificatifs extends StatefulWidget {
  const Justificatifs({super.key});

  @override
  State<Justificatifs> createState() => _JustificatifsState();
}

class _JustificatifsState extends State<Justificatifs> {
  // Simulation de la réponse Backend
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
                  // Utilisation de builder simple pour gérer le bouton à la fin
                  itemCount: justificatifsData.length + 1, // +1 pour le bouton
                  physics: const BouncingScrollPhysics(),
                  itemBuilder: (context, index) {
                    // Si on est à l'index final, on affiche le bouton
                    if (index == justificatifsData.length) {
                      return Padding(
                        padding: EdgeInsets.symmetric(
                          vertical: 20.h,
                          horizontal: 26.w,
                        ),
                        child: Bottons(
                          textstyle: AppStyles.white24w700.copyWith(
                            fontSize: 15.sp,
                          ),
                          title:
                              "Nouveau justificatif", // Assure-toi que ton widget accepte un titre
                          onPress: () {},
                        ),
                      );
                    }

                    // Sinon, on affiche la carte normale
                    final item = justificatifsData[index];
                    return Padding(
                      padding: EdgeInsets.only(
                        bottom: 16.h,
                      ), // Remplace separatorBuilder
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
