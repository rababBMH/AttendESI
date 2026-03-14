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
  final List<PlanningModel>? planning;
  const PlanningScreen({super.key, this.planning});

  @override
  State<PlanningScreen> createState() => _PlanningScreenState();
}

class _PlanningScreenState extends State<PlanningScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);

    final cubit = context.read<PlanningCubit>();
    cubit.fetchSchedule();
    cubit.fetchExams();
    cubit.fetchExamsRemplacement();
  }

  Map<String, List<PlanningModel>> _groupByJour(List<PlanningModel> planningList) {
    final Map<String, List<PlanningModel>> grouped = {};
    for (var item in planningList) {
      final jour = item.jour ?? "Jour inconnu";
      if (!grouped.containsKey(jour)) {
        grouped[jour] = [];
      }
      grouped[jour]!.add(item);
    }
    return grouped;
  }

  Widget _buildShimmerPlaceholder() {
    return ListView.builder(
      itemCount: 6,
      physics: const BouncingScrollPhysics(),
      itemBuilder: (context, index) {
        return Padding(
          padding: EdgeInsets.only(bottom: 16.h),
          child: ShimmerEffect(
            baseColor: AppColors.greyColor,
            highlightColor: AppColors.lightGreyColor,
            child: Container(
              padding: EdgeInsets.all(20.sp),
              decoration: BoxDecoration(
                color: Colors.grey[200],
                borderRadius: BorderRadius.circular(24),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        width: 130.w,
                        height: 18.h,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(6),
                        ),
                      ),
                      Container(
                        width: 70.w,
                        height: 28.h,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                    ],
                  ),
                  HeightSpace(10),
                  Container(
                    width: 100.w,
                    height: 14.h,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(6),
                    ),
                  ),
                  HeightSpace(8),
                  Container(
                    width: 120.w,
                    height: 14.h,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(6),
                    ),
                  ),
                  HeightSpace(6),
                  Container(
                    width: 160.w,
                    height: 14.h,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(6),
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

  Widget _buildEmptyState() {
    return Center(
      child: Image.asset(Images.emptyState, width: 400.w, height: 300.h),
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
                child: BlocBuilder<PlanningCubit, PlanningState>(
                  builder: (context, state) {
                    if (state is LoadingState || state is InitialState) {
                      return _buildShimmerPlaceholder();
                    }
                    if (state is ErrorState) {
                      return _buildEmptyState();
                    }

                    final List<PlanningModel> normalePlanning =
                        state is ScheduleLoadedState
                            ? state.schedule
                                .where((m) => ['TP', 'TD', 'Cours'].contains(m.typeSeance))
                                .toList()
                            : [];

                    final List<PlanningModel> examenPlanning =
                        state is ExamsLoadedState
                            ? state.exams.where((m) => m.type == 'EMD').toList()
                            : [];

                    final List<PlanningModel> remplacementPlanning =
                        state is ExamsRemplacementLoadedState
                            ? state.examsRemplacement
                                .where((m) => m.type == 'REMPLACEMENT')
                                .toList()
                            : [];

                    final bool hasExamen = examenPlanning.isNotEmpty;
                    final List<PlanningModel> principalePlanning =
                        hasExamen ? examenPlanning : normalePlanning;
                    final String principaleLabel = hasExamen ? "Examens" : "Normale";

                    return RefreshIndicator(
                      backgroundColor: AppColors.whiteColor,
                      color: AppColors.blueColorE,
                      onRefresh: () async {
                        await context.read<PlanningCubit>().fetchSchedule();
                        await context.read<PlanningCubit>().fetchExams();
                        await context.read<PlanningCubit>().fetchExamsRemplacement();
                      },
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
                                labelStyle: AppStyles.black15w700,
                                indicatorColor: const Color(0xff0F6BFA),
                                indicatorSize: TabBarIndicatorSize.tab,
                                indicatorWeight: 2.w,
                                controller: _tabController,
                                tabs: [
                                  Tab(text: principaleLabel),
                                  const Tab(text: "Remplacement"),
                                ],
                              ),
                            ),
                          ),
                        ],
                        body: TabBarView(
                          controller: _tabController,
                          children: [
                            principalePlanning.isEmpty
                                ? _buildEmptyState()
                                : ListView(
                                   physics: const AlwaysScrollableScrollPhysics(),
                                    padding: EdgeInsets.all(16),
                                    children: _groupByJour(principalePlanning)
                                        .entries
                                        .map((entry) => DayScheduleCard(
                                              jour: entry.key,
                                              matieres: entry.value,
                                            ))
                                        .toList(),
                                  ),
                            remplacementPlanning.isEmpty
                                ? _buildEmptyState()
                                : ListView(
                                   physics: const AlwaysScrollableScrollPhysics(),
                                    padding: EdgeInsets.all(16),
                                    children: _groupByJour(remplacementPlanning)
                                        .entries
                                        .map((entry) => DayScheduleCard(
                                              jour: entry.key,
                                              matieres: entry.value,
                                            ))
                                        .toList(),
                                  ),
                          ],
                        ),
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