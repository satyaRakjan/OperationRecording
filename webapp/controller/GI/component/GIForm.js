sap.ui.define([], function () {
  //Net Qty 04
  var Packaging = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    
    {
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Withdrawal Qty",
      valueID: "WithdrawalQty",
      unit: true,
      headerText: false,
    },
    // {
    //   label: "Plan Qty Observe",
    //   valueID: "VolumeObs",
    //   unit: true,
    //   headerText: false,
    // },
    {
      label: "Entry Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ConvertQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Reason of Movement",
      valueID: "ReasonMovent",
      unit: false,
      headerText: false,
    },
    // {
    //   label: "Sampling Qty",
    //   valueID: "SamplingQty",
    //   unit: true,
    //   headerText: false,
    // },
    // {
    //   label: "Loss Qty",
    //   valueID: "LossQty",
    //   unit: true,
    //   headerText: false,
    // },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
    },
  ];

  //Net Weight 03
  var Additive = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "Size",
      valueID: "Size",
      unit: false,
      headerText: false,
    },
    //ConvertQty
    {
      label: "Stock Qty",
      valueID: "OnHand",
      unit: true,
      headerText: false,
    },
    {
      label: "Plan Qty Observe",
      valueID: "VolumeObs",
      unit: true,
      headerText: false,
    },
    {
      label: "Net Qty",
      valueID: "NetQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: "Gross Weight",
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: "Gross Weight",
    },
    {
      label: "Actual Used",
      valueID: "Actual",
      unit: true,
      headerText: "Gross Weight",
    },
    {
      label: "Qty in Parallel",
      valueID: "ConvertQty",
      unit: true,
      headerText: "Gross Weight",
    },
    // {
    //   label: "Prod Used",
    //   valueID: "Prod",
    //   unit: true,
    //   headerText: "Net Weight",
    // },
    {
      label: "Part Full",
      valueID: "PartFull",
      unit: true,
      headerText: "Net Weight",
    },
    {
      label: "L/G",
      valueID: "GainLoss",
      unit: true,
      headerText: "Net Weight",
    },
    {
      label: "ใช้หมดถัง",
      valueID: "EmptyTank",
      unit: false,
      headerText: "Net Weight",
    },
    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
    },
  ];

  //Meter(D/L) 01
  var BaseOil = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "Density",
      valueID: "Density",
      unit: false,
      headerText: false,
    },
    {
      label: "Temp Observe",
      valueID: "Temperature",
      unit: true,
      headerText: false,
    },
    {
      label: "Plan Qty Observe",
      valueID: "VolumeObs",
      unit: true,
      headerText: false,
    },
    {
      label: "D/L or L",
      valueID: "DL",
      unit: false,
      headerText: "Plan",
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: "Plan",
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: "Plan",
    },
    {
      label: "Qty Observe",
      valueID: "QtyObserve",
      unit: true,
      headerText: "Plan",
    },

    {
      label: "Qty L30",
      valueID: "QtyL30",
      unit: true,
      headerText: "Plan",
    },
    {
      label: "Qty in Parallel",
      valueID: "ConvertQty",
      unit: true,
      headerText: "Plan",
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: "Plan",
    },
    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
    },
  ];

  //Mass Flow Meter 02
  var Mass = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "Plan Qty Observe",
      valueID: "VolumeObs",
      unit: true,
      headerText: false,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Actual Use",
      valueID: "Actual",
      unit: true,
      headerText: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ConvertQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
    },
  ];

  var GR = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Withdrawal Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
  ];

  return {
    findFormName: function (MRP) {
      var Form = [];
      switch (true) {
        case MRP === "R01":
          Form.push({
            form: BaseOil,
            default: "01",
          });
          break;
        case MRP === "01":
          Form.push({
            form: BaseOil,
            default: "01",
          });
          break;
        case MRP === "R02":
          Form.push({
            form: Additive,
            default: "03",
          });
          break;
        case MRP === "03":
          Form.push({
            form: Additive,
            default: "03",
          });
          break;
        case MRP === "P01":
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP === "04":
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP === "S01":
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP === "I01":
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP === "I02":
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP === "F30":
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP.includes("F"):
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP === "F20":
          Form.push({
            form: Packaging,
            default: "04",
          });
          break;
        case MRP === "02":
          Form.push({
            form: Mass,
            default: "02",
          });
          break;
        default:
          Form.push({
            form: Packaging,
            default: "04",
          });
      }
      return Form;
    },
  };
});
