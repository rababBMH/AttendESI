import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type MatiereModel = runtime.Types.Result.DefaultSelection<Prisma.$MatierePayload>;
export type AggregateMatiere = {
    _count: MatiereCountAggregateOutputType | null;
    _avg: MatiereAvgAggregateOutputType | null;
    _sum: MatiereSumAggregateOutputType | null;
    _min: MatiereMinAggregateOutputType | null;
    _max: MatiereMaxAggregateOutputType | null;
};
export type MatiereAvgAggregateOutputType = {
    id: number | null;
    coefficient: number | null;
};
export type MatiereSumAggregateOutputType = {
    id: number | null;
    coefficient: number | null;
};
export type MatiereMinAggregateOutputType = {
    id: number | null;
    nom_matiere: string | null;
    coefficient: number | null;
    situation: string | null;
    specialite: string | null;
};
export type MatiereMaxAggregateOutputType = {
    id: number | null;
    nom_matiere: string | null;
    coefficient: number | null;
    situation: string | null;
    specialite: string | null;
};
export type MatiereCountAggregateOutputType = {
    id: number;
    nom_matiere: number;
    coefficient: number;
    situation: number;
    specialite: number;
    _all: number;
};
export type MatiereAvgAggregateInputType = {
    id?: true;
    coefficient?: true;
};
export type MatiereSumAggregateInputType = {
    id?: true;
    coefficient?: true;
};
export type MatiereMinAggregateInputType = {
    id?: true;
    nom_matiere?: true;
    coefficient?: true;
    situation?: true;
    specialite?: true;
};
export type MatiereMaxAggregateInputType = {
    id?: true;
    nom_matiere?: true;
    coefficient?: true;
    situation?: true;
    specialite?: true;
};
export type MatiereCountAggregateInputType = {
    id?: true;
    nom_matiere?: true;
    coefficient?: true;
    situation?: true;
    specialite?: true;
    _all?: true;
};
export type MatiereAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MatiereWhereInput;
    orderBy?: Prisma.MatiereOrderByWithRelationInput | Prisma.MatiereOrderByWithRelationInput[];
    cursor?: Prisma.MatiereWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | MatiereCountAggregateInputType;
    _avg?: MatiereAvgAggregateInputType;
    _sum?: MatiereSumAggregateInputType;
    _min?: MatiereMinAggregateInputType;
    _max?: MatiereMaxAggregateInputType;
};
export type GetMatiereAggregateType<T extends MatiereAggregateArgs> = {
    [P in keyof T & keyof AggregateMatiere]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateMatiere[P]> : Prisma.GetScalarType<T[P], AggregateMatiere[P]>;
};
export type MatiereGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MatiereWhereInput;
    orderBy?: Prisma.MatiereOrderByWithAggregationInput | Prisma.MatiereOrderByWithAggregationInput[];
    by: Prisma.MatiereScalarFieldEnum[] | Prisma.MatiereScalarFieldEnum;
    having?: Prisma.MatiereScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: MatiereCountAggregateInputType | true;
    _avg?: MatiereAvgAggregateInputType;
    _sum?: MatiereSumAggregateInputType;
    _min?: MatiereMinAggregateInputType;
    _max?: MatiereMaxAggregateInputType;
};
export type MatiereGroupByOutputType = {
    id: number;
    nom_matiere: string;
    coefficient: number;
    situation: string;
    specialite: string;
    _count: MatiereCountAggregateOutputType | null;
    _avg: MatiereAvgAggregateOutputType | null;
    _sum: MatiereSumAggregateOutputType | null;
    _min: MatiereMinAggregateOutputType | null;
    _max: MatiereMaxAggregateOutputType | null;
};
type GetMatiereGroupByPayload<T extends MatiereGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<MatiereGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof MatiereGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], MatiereGroupByOutputType[P]> : Prisma.GetScalarType<T[P], MatiereGroupByOutputType[P]>;
}>>;
export type MatiereWhereInput = {
    AND?: Prisma.MatiereWhereInput | Prisma.MatiereWhereInput[];
    OR?: Prisma.MatiereWhereInput[];
    NOT?: Prisma.MatiereWhereInput | Prisma.MatiereWhereInput[];
    id?: Prisma.IntFilter<"Matiere"> | number;
    nom_matiere?: Prisma.StringFilter<"Matiere"> | string;
    coefficient?: Prisma.IntFilter<"Matiere"> | number;
    situation?: Prisma.StringFilter<"Matiere"> | string;
    specialite?: Prisma.StringFilter<"Matiere"> | string;
    professeurs?: Prisma.ProfesseurListRelationFilter;
};
export type MatiereOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    nom_matiere?: Prisma.SortOrder;
    coefficient?: Prisma.SortOrder;
    situation?: Prisma.SortOrder;
    specialite?: Prisma.SortOrder;
    professeurs?: Prisma.ProfesseurOrderByRelationAggregateInput;
};
export type MatiereWhereUniqueInput = Prisma.AtLeast<{
    id?: number;
    AND?: Prisma.MatiereWhereInput | Prisma.MatiereWhereInput[];
    OR?: Prisma.MatiereWhereInput[];
    NOT?: Prisma.MatiereWhereInput | Prisma.MatiereWhereInput[];
    nom_matiere?: Prisma.StringFilter<"Matiere"> | string;
    coefficient?: Prisma.IntFilter<"Matiere"> | number;
    situation?: Prisma.StringFilter<"Matiere"> | string;
    specialite?: Prisma.StringFilter<"Matiere"> | string;
    professeurs?: Prisma.ProfesseurListRelationFilter;
}, "id">;
export type MatiereOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    nom_matiere?: Prisma.SortOrder;
    coefficient?: Prisma.SortOrder;
    situation?: Prisma.SortOrder;
    specialite?: Prisma.SortOrder;
    _count?: Prisma.MatiereCountOrderByAggregateInput;
    _avg?: Prisma.MatiereAvgOrderByAggregateInput;
    _max?: Prisma.MatiereMaxOrderByAggregateInput;
    _min?: Prisma.MatiereMinOrderByAggregateInput;
    _sum?: Prisma.MatiereSumOrderByAggregateInput;
};
export type MatiereScalarWhereWithAggregatesInput = {
    AND?: Prisma.MatiereScalarWhereWithAggregatesInput | Prisma.MatiereScalarWhereWithAggregatesInput[];
    OR?: Prisma.MatiereScalarWhereWithAggregatesInput[];
    NOT?: Prisma.MatiereScalarWhereWithAggregatesInput | Prisma.MatiereScalarWhereWithAggregatesInput[];
    id?: Prisma.IntWithAggregatesFilter<"Matiere"> | number;
    nom_matiere?: Prisma.StringWithAggregatesFilter<"Matiere"> | string;
    coefficient?: Prisma.IntWithAggregatesFilter<"Matiere"> | number;
    situation?: Prisma.StringWithAggregatesFilter<"Matiere"> | string;
    specialite?: Prisma.StringWithAggregatesFilter<"Matiere"> | string;
};
export type MatiereCreateInput = {
    nom_matiere: string;
    coefficient?: number;
    situation: string;
    specialite: string;
    professeurs?: Prisma.ProfesseurCreateNestedManyWithoutMatieresInput;
};
export type MatiereUncheckedCreateInput = {
    id?: number;
    nom_matiere: string;
    coefficient?: number;
    situation: string;
    specialite: string;
    professeurs?: Prisma.ProfesseurUncheckedCreateNestedManyWithoutMatieresInput;
};
export type MatiereUpdateInput = {
    nom_matiere?: Prisma.StringFieldUpdateOperationsInput | string;
    coefficient?: Prisma.IntFieldUpdateOperationsInput | number;
    situation?: Prisma.StringFieldUpdateOperationsInput | string;
    specialite?: Prisma.StringFieldUpdateOperationsInput | string;
    professeurs?: Prisma.ProfesseurUpdateManyWithoutMatieresNestedInput;
};
export type MatiereUncheckedUpdateInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    nom_matiere?: Prisma.StringFieldUpdateOperationsInput | string;
    coefficient?: Prisma.IntFieldUpdateOperationsInput | number;
    situation?: Prisma.StringFieldUpdateOperationsInput | string;
    specialite?: Prisma.StringFieldUpdateOperationsInput | string;
    professeurs?: Prisma.ProfesseurUncheckedUpdateManyWithoutMatieresNestedInput;
};
export type MatiereCreateManyInput = {
    id?: number;
    nom_matiere: string;
    coefficient?: number;
    situation: string;
    specialite: string;
};
export type MatiereUpdateManyMutationInput = {
    nom_matiere?: Prisma.StringFieldUpdateOperationsInput | string;
    coefficient?: Prisma.IntFieldUpdateOperationsInput | number;
    situation?: Prisma.StringFieldUpdateOperationsInput | string;
    specialite?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type MatiereUncheckedUpdateManyInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    nom_matiere?: Prisma.StringFieldUpdateOperationsInput | string;
    coefficient?: Prisma.IntFieldUpdateOperationsInput | number;
    situation?: Prisma.StringFieldUpdateOperationsInput | string;
    specialite?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type MatiereListRelationFilter = {
    every?: Prisma.MatiereWhereInput;
    some?: Prisma.MatiereWhereInput;
    none?: Prisma.MatiereWhereInput;
};
export type MatiereOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type MatiereCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    nom_matiere?: Prisma.SortOrder;
    coefficient?: Prisma.SortOrder;
    situation?: Prisma.SortOrder;
    specialite?: Prisma.SortOrder;
};
export type MatiereAvgOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    coefficient?: Prisma.SortOrder;
};
export type MatiereMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    nom_matiere?: Prisma.SortOrder;
    coefficient?: Prisma.SortOrder;
    situation?: Prisma.SortOrder;
    specialite?: Prisma.SortOrder;
};
export type MatiereMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    nom_matiere?: Prisma.SortOrder;
    coefficient?: Prisma.SortOrder;
    situation?: Prisma.SortOrder;
    specialite?: Prisma.SortOrder;
};
export type MatiereSumOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    coefficient?: Prisma.SortOrder;
};
export type MatiereCreateNestedManyWithoutProfesseursInput = {
    create?: Prisma.XOR<Prisma.MatiereCreateWithoutProfesseursInput, Prisma.MatiereUncheckedCreateWithoutProfesseursInput> | Prisma.MatiereCreateWithoutProfesseursInput[] | Prisma.MatiereUncheckedCreateWithoutProfesseursInput[];
    connectOrCreate?: Prisma.MatiereCreateOrConnectWithoutProfesseursInput | Prisma.MatiereCreateOrConnectWithoutProfesseursInput[];
    connect?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
};
export type MatiereUncheckedCreateNestedManyWithoutProfesseursInput = {
    create?: Prisma.XOR<Prisma.MatiereCreateWithoutProfesseursInput, Prisma.MatiereUncheckedCreateWithoutProfesseursInput> | Prisma.MatiereCreateWithoutProfesseursInput[] | Prisma.MatiereUncheckedCreateWithoutProfesseursInput[];
    connectOrCreate?: Prisma.MatiereCreateOrConnectWithoutProfesseursInput | Prisma.MatiereCreateOrConnectWithoutProfesseursInput[];
    connect?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
};
export type MatiereUpdateManyWithoutProfesseursNestedInput = {
    create?: Prisma.XOR<Prisma.MatiereCreateWithoutProfesseursInput, Prisma.MatiereUncheckedCreateWithoutProfesseursInput> | Prisma.MatiereCreateWithoutProfesseursInput[] | Prisma.MatiereUncheckedCreateWithoutProfesseursInput[];
    connectOrCreate?: Prisma.MatiereCreateOrConnectWithoutProfesseursInput | Prisma.MatiereCreateOrConnectWithoutProfesseursInput[];
    upsert?: Prisma.MatiereUpsertWithWhereUniqueWithoutProfesseursInput | Prisma.MatiereUpsertWithWhereUniqueWithoutProfesseursInput[];
    set?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    disconnect?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    delete?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    connect?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    update?: Prisma.MatiereUpdateWithWhereUniqueWithoutProfesseursInput | Prisma.MatiereUpdateWithWhereUniqueWithoutProfesseursInput[];
    updateMany?: Prisma.MatiereUpdateManyWithWhereWithoutProfesseursInput | Prisma.MatiereUpdateManyWithWhereWithoutProfesseursInput[];
    deleteMany?: Prisma.MatiereScalarWhereInput | Prisma.MatiereScalarWhereInput[];
};
export type MatiereUncheckedUpdateManyWithoutProfesseursNestedInput = {
    create?: Prisma.XOR<Prisma.MatiereCreateWithoutProfesseursInput, Prisma.MatiereUncheckedCreateWithoutProfesseursInput> | Prisma.MatiereCreateWithoutProfesseursInput[] | Prisma.MatiereUncheckedCreateWithoutProfesseursInput[];
    connectOrCreate?: Prisma.MatiereCreateOrConnectWithoutProfesseursInput | Prisma.MatiereCreateOrConnectWithoutProfesseursInput[];
    upsert?: Prisma.MatiereUpsertWithWhereUniqueWithoutProfesseursInput | Prisma.MatiereUpsertWithWhereUniqueWithoutProfesseursInput[];
    set?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    disconnect?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    delete?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    connect?: Prisma.MatiereWhereUniqueInput | Prisma.MatiereWhereUniqueInput[];
    update?: Prisma.MatiereUpdateWithWhereUniqueWithoutProfesseursInput | Prisma.MatiereUpdateWithWhereUniqueWithoutProfesseursInput[];
    updateMany?: Prisma.MatiereUpdateManyWithWhereWithoutProfesseursInput | Prisma.MatiereUpdateManyWithWhereWithoutProfesseursInput[];
    deleteMany?: Prisma.MatiereScalarWhereInput | Prisma.MatiereScalarWhereInput[];
};
export type MatiereCreateWithoutProfesseursInput = {
    nom_matiere: string;
    coefficient?: number;
    situation: string;
    specialite: string;
};
export type MatiereUncheckedCreateWithoutProfesseursInput = {
    id?: number;
    nom_matiere: string;
    coefficient?: number;
    situation: string;
    specialite: string;
};
export type MatiereCreateOrConnectWithoutProfesseursInput = {
    where: Prisma.MatiereWhereUniqueInput;
    create: Prisma.XOR<Prisma.MatiereCreateWithoutProfesseursInput, Prisma.MatiereUncheckedCreateWithoutProfesseursInput>;
};
export type MatiereUpsertWithWhereUniqueWithoutProfesseursInput = {
    where: Prisma.MatiereWhereUniqueInput;
    update: Prisma.XOR<Prisma.MatiereUpdateWithoutProfesseursInput, Prisma.MatiereUncheckedUpdateWithoutProfesseursInput>;
    create: Prisma.XOR<Prisma.MatiereCreateWithoutProfesseursInput, Prisma.MatiereUncheckedCreateWithoutProfesseursInput>;
};
export type MatiereUpdateWithWhereUniqueWithoutProfesseursInput = {
    where: Prisma.MatiereWhereUniqueInput;
    data: Prisma.XOR<Prisma.MatiereUpdateWithoutProfesseursInput, Prisma.MatiereUncheckedUpdateWithoutProfesseursInput>;
};
export type MatiereUpdateManyWithWhereWithoutProfesseursInput = {
    where: Prisma.MatiereScalarWhereInput;
    data: Prisma.XOR<Prisma.MatiereUpdateManyMutationInput, Prisma.MatiereUncheckedUpdateManyWithoutProfesseursInput>;
};
export type MatiereScalarWhereInput = {
    AND?: Prisma.MatiereScalarWhereInput | Prisma.MatiereScalarWhereInput[];
    OR?: Prisma.MatiereScalarWhereInput[];
    NOT?: Prisma.MatiereScalarWhereInput | Prisma.MatiereScalarWhereInput[];
    id?: Prisma.IntFilter<"Matiere"> | number;
    nom_matiere?: Prisma.StringFilter<"Matiere"> | string;
    coefficient?: Prisma.IntFilter<"Matiere"> | number;
    situation?: Prisma.StringFilter<"Matiere"> | string;
    specialite?: Prisma.StringFilter<"Matiere"> | string;
};
export type MatiereUpdateWithoutProfesseursInput = {
    nom_matiere?: Prisma.StringFieldUpdateOperationsInput | string;
    coefficient?: Prisma.IntFieldUpdateOperationsInput | number;
    situation?: Prisma.StringFieldUpdateOperationsInput | string;
    specialite?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type MatiereUncheckedUpdateWithoutProfesseursInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    nom_matiere?: Prisma.StringFieldUpdateOperationsInput | string;
    coefficient?: Prisma.IntFieldUpdateOperationsInput | number;
    situation?: Prisma.StringFieldUpdateOperationsInput | string;
    specialite?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type MatiereUncheckedUpdateManyWithoutProfesseursInput = {
    id?: Prisma.IntFieldUpdateOperationsInput | number;
    nom_matiere?: Prisma.StringFieldUpdateOperationsInput | string;
    coefficient?: Prisma.IntFieldUpdateOperationsInput | number;
    situation?: Prisma.StringFieldUpdateOperationsInput | string;
    specialite?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type MatiereCountOutputType = {
    professeurs: number;
};
export type MatiereCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    professeurs?: boolean | MatiereCountOutputTypeCountProfesseursArgs;
};
export type MatiereCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereCountOutputTypeSelect<ExtArgs> | null;
};
export type MatiereCountOutputTypeCountProfesseursArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProfesseurWhereInput;
};
export type MatiereSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    nom_matiere?: boolean;
    coefficient?: boolean;
    situation?: boolean;
    specialite?: boolean;
    professeurs?: boolean | Prisma.Matiere$professeursArgs<ExtArgs>;
    _count?: boolean | Prisma.MatiereCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["matiere"]>;
export type MatiereSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    nom_matiere?: boolean;
    coefficient?: boolean;
    situation?: boolean;
    specialite?: boolean;
}, ExtArgs["result"]["matiere"]>;
export type MatiereSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    nom_matiere?: boolean;
    coefficient?: boolean;
    situation?: boolean;
    specialite?: boolean;
}, ExtArgs["result"]["matiere"]>;
export type MatiereSelectScalar = {
    id?: boolean;
    nom_matiere?: boolean;
    coefficient?: boolean;
    situation?: boolean;
    specialite?: boolean;
};
export type MatiereOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "nom_matiere" | "coefficient" | "situation" | "specialite", ExtArgs["result"]["matiere"]>;
export type MatiereInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    professeurs?: boolean | Prisma.Matiere$professeursArgs<ExtArgs>;
    _count?: boolean | Prisma.MatiereCountOutputTypeDefaultArgs<ExtArgs>;
};
export type MatiereIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type MatiereIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $MatierePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Matiere";
    objects: {
        professeurs: Prisma.$ProfesseurPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: number;
        nom_matiere: string;
        coefficient: number;
        situation: string;
        specialite: string;
    }, ExtArgs["result"]["matiere"]>;
    composites: {};
};
export type MatiereGetPayload<S extends boolean | null | undefined | MatiereDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$MatierePayload, S>;
export type MatiereCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<MatiereFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: MatiereCountAggregateInputType | true;
};
export interface MatiereDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Matiere'];
        meta: {
            name: 'Matiere';
        };
    };
    findUnique<T extends MatiereFindUniqueArgs>(args: Prisma.SelectSubset<T, MatiereFindUniqueArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends MatiereFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, MatiereFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends MatiereFindFirstArgs>(args?: Prisma.SelectSubset<T, MatiereFindFirstArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends MatiereFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, MatiereFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends MatiereFindManyArgs>(args?: Prisma.SelectSubset<T, MatiereFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends MatiereCreateArgs>(args: Prisma.SelectSubset<T, MatiereCreateArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends MatiereCreateManyArgs>(args?: Prisma.SelectSubset<T, MatiereCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends MatiereCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, MatiereCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends MatiereDeleteArgs>(args: Prisma.SelectSubset<T, MatiereDeleteArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends MatiereUpdateArgs>(args: Prisma.SelectSubset<T, MatiereUpdateArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends MatiereDeleteManyArgs>(args?: Prisma.SelectSubset<T, MatiereDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends MatiereUpdateManyArgs>(args: Prisma.SelectSubset<T, MatiereUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends MatiereUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, MatiereUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends MatiereUpsertArgs>(args: Prisma.SelectSubset<T, MatiereUpsertArgs<ExtArgs>>): Prisma.Prisma__MatiereClient<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends MatiereCountArgs>(args?: Prisma.Subset<T, MatiereCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], MatiereCountAggregateOutputType> : number>;
    aggregate<T extends MatiereAggregateArgs>(args: Prisma.Subset<T, MatiereAggregateArgs>): Prisma.PrismaPromise<GetMatiereAggregateType<T>>;
    groupBy<T extends MatiereGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: MatiereGroupByArgs['orderBy'];
    } : {
        orderBy?: MatiereGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, MatiereGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMatiereGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: MatiereFieldRefs;
}
export interface Prisma__MatiereClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    professeurs<T extends Prisma.Matiere$professeursArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Matiere$professeursArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface MatiereFieldRefs {
    readonly id: Prisma.FieldRef<"Matiere", 'Int'>;
    readonly nom_matiere: Prisma.FieldRef<"Matiere", 'String'>;
    readonly coefficient: Prisma.FieldRef<"Matiere", 'Int'>;
    readonly situation: Prisma.FieldRef<"Matiere", 'String'>;
    readonly specialite: Prisma.FieldRef<"Matiere", 'String'>;
}
export type MatiereFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where: Prisma.MatiereWhereUniqueInput;
};
export type MatiereFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where: Prisma.MatiereWhereUniqueInput;
};
export type MatiereFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where?: Prisma.MatiereWhereInput;
    orderBy?: Prisma.MatiereOrderByWithRelationInput | Prisma.MatiereOrderByWithRelationInput[];
    cursor?: Prisma.MatiereWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MatiereScalarFieldEnum | Prisma.MatiereScalarFieldEnum[];
};
export type MatiereFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where?: Prisma.MatiereWhereInput;
    orderBy?: Prisma.MatiereOrderByWithRelationInput | Prisma.MatiereOrderByWithRelationInput[];
    cursor?: Prisma.MatiereWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MatiereScalarFieldEnum | Prisma.MatiereScalarFieldEnum[];
};
export type MatiereFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where?: Prisma.MatiereWhereInput;
    orderBy?: Prisma.MatiereOrderByWithRelationInput | Prisma.MatiereOrderByWithRelationInput[];
    cursor?: Prisma.MatiereWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MatiereScalarFieldEnum | Prisma.MatiereScalarFieldEnum[];
};
export type MatiereCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MatiereCreateInput, Prisma.MatiereUncheckedCreateInput>;
};
export type MatiereCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.MatiereCreateManyInput | Prisma.MatiereCreateManyInput[];
    skipDuplicates?: boolean;
};
export type MatiereCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    data: Prisma.MatiereCreateManyInput | Prisma.MatiereCreateManyInput[];
    skipDuplicates?: boolean;
};
export type MatiereUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MatiereUpdateInput, Prisma.MatiereUncheckedUpdateInput>;
    where: Prisma.MatiereWhereUniqueInput;
};
export type MatiereUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.MatiereUpdateManyMutationInput, Prisma.MatiereUncheckedUpdateManyInput>;
    where?: Prisma.MatiereWhereInput;
    limit?: number;
};
export type MatiereUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MatiereUpdateManyMutationInput, Prisma.MatiereUncheckedUpdateManyInput>;
    where?: Prisma.MatiereWhereInput;
    limit?: number;
};
export type MatiereUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where: Prisma.MatiereWhereUniqueInput;
    create: Prisma.XOR<Prisma.MatiereCreateInput, Prisma.MatiereUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.MatiereUpdateInput, Prisma.MatiereUncheckedUpdateInput>;
};
export type MatiereDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where: Prisma.MatiereWhereUniqueInput;
};
export type MatiereDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MatiereWhereInput;
    limit?: number;
};
export type Matiere$professeursArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where?: Prisma.ProfesseurWhereInput;
    orderBy?: Prisma.ProfesseurOrderByWithRelationInput | Prisma.ProfesseurOrderByWithRelationInput[];
    cursor?: Prisma.ProfesseurWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProfesseurScalarFieldEnum | Prisma.ProfesseurScalarFieldEnum[];
};
export type MatiereDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
};
export {};
