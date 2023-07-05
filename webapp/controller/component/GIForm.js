sap.ui.define([], function () {
  "use strict";

  var GIForm = [
    {
      label: "Stroage Location",
      valueID: "StorageLocation",
      unit: "StorageUnit",
    },
    {
      label: "Batch No",
      valueID: "BatchNo",
      unit: false,
    },
    {
      label: "Requirement Qty:(Plan)",
      valueID: "RequiQty",
      unit: "Unit",
    },
    {
      label: "Withdrawal Qty",
      valueID: "WitdrawQTY",
      unit: "Unit",
    },
    {
      label: "Entry Qty",
      valueID: "EntryQty",
      unit: "Unit",
    },
    {
      label: "Remark",
      valueID: "Remark",
      unit: false,
    },
  ];

  var GIPlan = [
    {
      label: "Litres 30C",
      valueID: "litres30C",
      unit: false,
    },
    {
      label: "Litres Observe",
      valueID: "litresObserve",
      unit: false,
    },
  ];

  var GIActual = [
    {
      label: "Litres Observe",
      valueID: "litresObserve",
      unit: false,
    },
    {
      label: "Litres 30C",
      valueID: "litres30C",
      unit: false,
    },
  ];

  var GIMeter = [
    {
      label: "Before Used",
      valueID: "BeforeUsed",
      unit: "Unit",
    },
    {
      label: "After Used",
      valueID: "AfterUsed",
      unit: "Unit",
    },
    {
      label: "Qty Observe",
      valueID: "QtyObserve",
      unit: "Unit",
    },
    {
      label: "Temp Observe",
      valueID: "TempObserve",
      unit: "TempUnit",
    },
    {
      label: "Qty L30",
      valueID: "QtyL30",
      unit: "Unit",
    },
  ];

  var exportForm = {
    Main: GIForm,
    Plan: GIPlan,
    Actual: GIActual,
    Meter: GIMeter,
  };

  return exportForm;
});
