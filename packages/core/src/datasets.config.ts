export interface DatasetsConfigFile {
    datasets: Dataset[];
}

export interface Dataset {
    name:              string;
    folder:            string;
    tableName:         string;
    description:       string;
    columns:           Column[];
    naturalKey:        string[];
    timestampColumn?:  null | string;
    timestampColumns?: string[];
}

export interface Column {
    name:        string;
    type:        SqlColumnType;
    primaryKey?: boolean;
}

export type SqlColumnType = "TEXT" | "INTEGER" | "REAL";
