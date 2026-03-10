import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/notifications/widget/notification_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';

class Notifications extends StatefulWidget {
  const Notifications({super.key});

  @override
  State<Notifications> createState() => _NotificationsState();
}

class _NotificationsState extends State<Notifications> {
  // Ta liste de données pour alimenter le builder
  final List<Map<String, String>> notificationsData = [
    {
      "title": "Test TP",
      "from": "Amina Taouli",
      "to": "Groupe 2",
      "time": "1h",
    },
    {
      "title": "Changement d’horaire",
      "from": "Admin",
      "to": "Groupe 2",
      "time": "2h",
    },
    {
      "title": "Test TP",
      "from": "Amina Taouli",
      "to": "Groupe 2",
      "time": "1h",
    },
    {
      "title": "Changement d’horaire",
      "from": "Admin",
      "to": "Groupe 2",
      "time": "2h",
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("Historique de Notification", style: AppStyles.blueA20w700),
        centerTitle: true,
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        toolbarHeight: 80.h,
        automaticallyImplyLeading: true,
      ),
      body: Padding(
        padding: EdgeInsets.symmetric(horizontal: 17.w),
        child: Column(
          children: [
            HeightSpace(20),
            Expanded(
              child: ListView.builder(
                itemCount: notificationsData.length,
                physics: const BouncingScrollPhysics(),
                itemBuilder: (context, index) {
                  return NotificationCard(
                    title: notificationsData[index]["title"]!,
                    from: notificationsData[index]["from"]!,
                    to: notificationsData[index]["to"]!,
                    time: notificationsData[index]["time"]!,
                    onTap: () {
                      context.pushNamed(
                        AppRoutes.notificationdetails,
                        extra: {
                          "title": notificationsData[index]["title"],
                          "from": notificationsData[index]["from"],
                          "to": notificationsData[index]["to"],
                          "date": notificationsData[index]["time"],
                          "message":
                              "Demain, il y a un test du module Électronique à 13h00 à l’amphi D.",
                        },
                      );
                    },
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
