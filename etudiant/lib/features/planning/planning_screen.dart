import 'package:etudiant/core/assets/images.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/planning/cubit/planning_cubit.dart';
import 'package:etudiant/features/planning/cubit/planning_state.dart';
import 'package:etudiant/features/planning/models/planning_model.dart';
import 'package:etudiant/features/planning/widget/day_schedule_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:shimmer_effect/shimmer_effect.dart';

class PlanningScreen extends StatefulWidget {
  const PlanningScreen({super.key});

  @override
  State<PlanningScreen> createState() => _PlanningScreenState();
}

class _PlanningScreenState extends State<PlanningScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();

    _tabController = TabController(length: 3, vsync: this);

    final cubit = context.read<PlanningCubit>();
    cubit.fetchSchedule();
    cubit.fetchExams();
    cubit.fetchExamsRemplacement();
  }

  Map<String, List<PlanningModel>> _groupByJour(List<PlanningModel> planning) {
    final Map<String, List<PlanningModel>> grouped = {};

    for (var item in planning) {
      final jour = item.jour ?? "Jour inconnu";
      grouped[jour] = [...(grouped[jour] ?? []), item];
    }

    return grouped;
  }

 Widget _buildEmptyState() {
  return ListView(
    physics: const AlwaysScrollableScrollPhysics(),
    children: [
      SizedBox(
        height: 400.h,
        child: Center(
          child: Image.asset(Images.emptyState, width: 400.w, height: 300.h),
        ),
      ),
    ],
  );
}

  Widget _buildShimmerList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 3,
      itemBuilder: (context, index) {
        return Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: ShimmerEffect(
            baseColor: AppColors.greyColor,
            highlightColor: AppColors.lightGreyColor,
            child: Container(
              decoration: BoxDecoration(
                color: AppColors.greyColor,
                borderRadius: BorderRadius.circular(12.r),
              ),
              child: Column(
                children: [
                  Container(
                    height: 50.h,
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(
                        colors: [Color(0xFF1351FE), Color(0xFF04AAEF)],
                      ),
                      borderRadius: BorderRadius.vertical(
                        top: Radius.circular(12),
                      ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.all(10),
                    child: Container(
                      height: 80.h,
                      decoration: BoxDecoration(
                        color: Colors.grey,
                        borderRadius: BorderRadius.circular(4.r),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildPlanningList(List<PlanningModel> planning) {
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(16),
      children: _groupByJour(planning).entries
          .map(
            (entry) => DayScheduleCard(jour: entry.key, matieres: entry.value),
          )
          .toList(),
    );
  }

  /// Normale tab
  Widget _buildNormaleTab() {
    return BlocBuilder<PlanningCubit, PlanningState>(
      builder: (context, state) {
        if (state.isLoadingSchedule && state.schedule.isEmpty) {
          return _buildShimmerList();
        }

        return RefreshIndicator(
          backgroundColor: AppColors.whiteColor,
          color: AppColors.blueColorE,
          onRefresh: () async {
            await context.read<PlanningCubit>().fetchSchedule();
          },
          child: state.schedule.isEmpty
              ? _buildEmptyState()
              : _buildPlanningList(state.schedule),
        );
      },
    );
  }

  /// Examen tab
  Widget _buildExamenTab() {
    return BlocBuilder<PlanningCubit, PlanningState>(
      builder: (context, state) {
        if (state.isLoadingExams && state.exams.isEmpty) {
          return _buildShimmerList();
        }

        return RefreshIndicator(
          backgroundColor: AppColors.whiteColor,
          color: AppColors.blueColorE,
          onRefresh: () async {
            await context.read<PlanningCubit>().fetchExams();
          },
          child: state.exams.isEmpty
              ? _buildEmptyState()
              : _buildPlanningList(state.exams),
        );
      },
    );
  }

  /// Remplacement tab
  Widget _buildRemplacementTab() {
    return BlocBuilder<PlanningCubit, PlanningState>(
      builder: (context, state) {
        if (state.isLoadingRemplacement && state.remplacements.isEmpty) {
          return _buildShimmerList();
        }

        return RefreshIndicator(
          backgroundColor: AppColors.whiteColor,
          color: AppColors.blueColorE,
          onRefresh: () async {
            await context.read<PlanningCubit>().fetchExamsRemplacement();
          },
          child: state.remplacements.isEmpty
              ? _buildEmptyState()
              : _buildPlanningList(state.remplacements),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("Emploi du temps", style: AppStyles.blueA20w700),
        centerTitle: true,
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        toolbarHeight: 80.h,
        automaticallyImplyLeading: false,
      ),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
          child: Column(
            children: [
              HeightSpace(20.h),
              Expanded(
                child: NestedScrollView(
                  headerSliverBuilder: (context, innerBoxIsScrolled) => [
                    SliverToBoxAdapter(
                      child: Container(
                        decoration: BoxDecoration(
                          color: const Color(0xffFAFCFE),
                          borderRadius: BorderRadius.circular(8.r),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.2),
                              blurRadius: 4,
                              offset: const Offset(0, 4),
                            ),
                          ],
                        ),
                        child: TabBar(
                          controller: _tabController,
                          labelStyle: AppStyles.black15w700,
                          indicatorColor: const Color(0xff0F6BFA),
                          indicatorSize: TabBarIndicatorSize.tab,
                          indicatorWeight: 2.w,
                          tabs: const [
                            Tab(text: "Normale"),
                            Tab(text: "Examen"),
                            Tab(text: "Remplacement"),
                          ],
                        ),
                      ),
                    ),
                  ],
                  body: TabBarView(
                    controller: _tabController,
                    children: [
                      _buildNormaleTab(),
                      _buildExamenTab(),
                      _buildRemplacementTab(),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
