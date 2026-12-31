
import {NoOpPipe} from "../../../pipes/no-op.pipe";
type DataTableColumnType = 'simple' | 'action' | 'icon';

export class DataTableColumnDefinition {

    columnType: DataTableColumnType;
    sortable: boolean = false;
    columnId: string;
    columnHeader: string;
    columnHeaderClasses : string = 'no-class';
    columnCellClasses : string = 'no-class';
    // Optional fixed column width, e.g. '120px'. When set, the column is pinned to this width
    // (flex: 0 0 <width>) on both header and body cells; when unset the column keeps the table's
    // default flex (it grows to share the remaining space). Prefer giving fixed widths to the
    // content columns and leaving the one free-text column unset so it absorbs the slack.
    columnWidth?: string;
    dtoPropertyName: string[] | undefined;
    pipeTransformer : any = NoOpPipe;
    pipeTransformerArgs : string[]= [];
    dtoComputedProperty?: (el:any) => any;
    commands : DataTableCommand[] = []

    constructor(colType: DataTableColumnType, aColId: string,  aColHeader: string) {
        this.columnType = colType;
        this.columnId = aColId;
        this.columnHeader = aColHeader;
    }

    getCommands(aBean: any) : DataTableCommand[] {
        var cmds: DataTableCommand[] = [];
        for (let c of this.commands) {
            if (!c.onCondition || c.onCondition(aBean)) {
                cmds.push(c)
            }
        }
        return cmds
    }

    getColumnValue(aBean: any) : any {
        const semLogContext = "data-table-column-definition::get-column-value"

        if (this.dtoComputedProperty) {
            return this.dtoComputedProperty(aBean);
        }

        if (this.dtoPropertyName && this.dtoPropertyName.length > 0) {
            for(let i = 0; i < this.dtoPropertyName.length; i++) {
                let v = aBean;
                let nameSegs = this.dtoPropertyName[i].split('.');
                for(let i = 0; i < nameSegs.length; i++) {
                    v = v[nameSegs[i]];
                    if (!v) {
                        break
                    }
                }

                if (v) {
                    return v
                }
            }
        }

        return "";
    }

    lookup(k : string) :string {
        return this[k as keyof DataTableColumnDefinition]
    }

    withBeanPropertyName(...c : string[]) : DataTableColumnDefinition {
        this.dtoPropertyName = c
        return this
    }

    withBeanComputedProperty(f : (el:any) => any) : DataTableColumnDefinition {
        this.dtoComputedProperty = f
        return this
    }

    withPipeTransformer(t : any, ...args:string[]) : DataTableColumnDefinition {
        this.pipeTransformer = t
        this.pipeTransformerArgs = args
        return this
    }

    withSort(t : boolean) : DataTableColumnDefinition {
        this.sortable = t
        return this
    }

    withClass(c : string) : SimpleColumnDefinition {
        this.columnCellClasses = c
        return this
    }

    withWidth(w : string) : DataTableColumnDefinition {
        this.columnWidth = w
        return this
    }

    // The `flex` shorthand for this column's cells: a fixed basis when a width is set, otherwise
    // null (no inline style) so the table's default flex applies and the column grows. A flex
    // table keeps a column aligned only when its header and body cells share this value, so the
    // template binds it on both.
    get flexStyle() : string | null {
        return this.columnWidth ? `0 0 ${this.columnWidth}` : null
    }
}

export class SimpleColumnDefinition extends DataTableColumnDefinition {
    constructor(aColId: string,  aColHeader: string) {
        super('simple', aColId, aColHeader);
    }


}

export interface DataTableCommand {
    command: string;
    actionIcon: string;
    commandAdditionalData?: any;
    tooltip?: string;
    className?: string
    onCondition?: (aBean: any) => boolean
}

export class DataTableColumnDefinitionIcon extends DataTableColumnDefinition {
  constructor(aColId: string, aColHeader: string) {
    super('icon', aColId, aColHeader);

    this.columnCellClasses = 'datatable-column-icon-icons';
    this.columnHeaderClasses = 'datatable-header-column-icon-icons';

    // if ((this.columnHeader == null ||this.columnHeader.length <= 3) && this.actionIcon != null) {
    // }
  }

  override lookup(k: string): string {
    return this[k as keyof DataTableColumnDefinitionIcon];
  }

  withIcon(
    actionIcon: string,
    className?: string,
    tooltip?: string,
  ): DataTableColumnDefinitionIcon {
    this.commands.push({
      command: '',
      actionIcon: actionIcon,
      tooltip: tooltip,
      className: className,
    });
    return this;
  }

  withConditionedIcon(
    actionIcon: string,
    condition: (aBean: any) => boolean,
    className?: string,
    tooltip?: string,
  ): DataTableColumnDefinitionIcon {
    this.commands.push({
      onCondition: condition,
      command: '',
      actionIcon: actionIcon,
      tooltip: tooltip,
      className: className,
    });
    return this;
  }
}

export class DataTableColumnDefinitionIconAction extends DataTableColumnDefinition {

    constructor(aColId: string, aColHeader: string) {
        super('action', aColId, aColHeader);

        this.columnCellClasses = "datatable-column-action-icons"
        this.columnHeaderClasses = "datatable-header-column-action-icons"

        // if ((this.columnHeader == null ||this.columnHeader.length <= 3) && this.actionIcon != null) {
        // }
    }

    override lookup(k : string) :string {
        return this[k as keyof DataTableColumnDefinitionIconAction]
    }

    // NOTE: `tooltip` now comes BEFORE the optional `className` — a tooltip is the expected field on
    // an action icon. This reorders the previous (className, tooltip) signature; existing call sites
    // must swap those two arguments.
    withAction(triggerCommand: string, actionIcon: string, tooltip?: string, className?: string) : DataTableColumnDefinitionIconAction {
        this.commands.push({command: triggerCommand, actionIcon: actionIcon, tooltip: tooltip, className: className})
        return this
    }

    withConditionedAction(triggerCommand: string, actionIcon: string, condition: (aBean: any) => boolean, tooltip?: string, className?: string) : DataTableColumnDefinitionIconAction {
        this.commands.push({onCondition: condition, command: triggerCommand, actionIcon: actionIcon, tooltip: tooltip, className: className})
        return this
    }
}

