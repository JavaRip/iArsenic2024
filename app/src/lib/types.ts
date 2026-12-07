import { ModelMessageCode } from '@/models';

// Mirrors Firestore's WhereFilterOp so callers don't need to change
export type WhereFilterOp =
    | '=='
    | '!='
    | '<'
    | '<='
    | '>'
    | '>='
    | 'in'
    | 'not-in'
    | 'array-contains'
    | 'array-contains-any';

export type QueryTuple = [string, WhereFilterOp, any];

export type Model5Data = {
    [key: string]: {
        districts: {
            [key: string]: {
                upazilas: {
                    [key: string]: {
                        unions: {
                            [key: string]: {
                                mouzas: {
                                    [key: string]: {
                                        s15: {
                                            m: ModelMessageCode,
                                            l?: number,
                                            u?: number,
                                            m2?: ModelMessageCode,
                                            m7?: ModelMessageCode,
                                            m9?: ModelMessageCode,
                                        },
                                        s45: { m: ModelMessageCode },
                                        s65: { m: ModelMessageCode },
                                        s90: { m: ModelMessageCode },
                                        s150: { m: ModelMessageCode, l: number, u: number },
                                        sD: { m: ModelMessageCode, l: number, u: number }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
};

export type Model6Data = {
    s15?: { m: ModelMessageCode, m2: ModelMessageCode, m7: ModelMessageCode, m9: ModelMessageCode, l: number, u: number },
    s45?: { m: ModelMessageCode, l: number, u: number },
    s65?: { m: ModelMessageCode, l: number, u: number },
    s90?: { m: ModelMessageCode, l: number, u: number },
    s150?: { m: ModelMessageCode, l: number, u: number },
    sD?: { m: ModelMessageCode, l: number, u: number }
};
