sap.ui.define([], function () {
  var Packaging = [
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
    },
    {
      label: "Requirement Qty:(Plan)",
      valueID: "RequirementQty",
      unit: "Unit",
    },
    {
      label: "Withdrawal Qty",
      valueID: "WithdrawalQty",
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

  var AdditivePlan = [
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

  var AdditiveActual = [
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

  var BaseOil = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
    },
    {
      label: "Density",
      valueID: "Density",
      unit: false,
    },
    {
      label: "Meter - Before Used",
      valueID: "MeterBefore",
      unit: true,
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
    },
    {
      label: "Qty Observe",
      valueID: "QtyObserve",
      unit: true,
    },
    {
      label: "Temp Observe",
      valueID: "Temperature",
      unit: true,
    },
    {
      label: "Qty L30",
      valueID: "QtyL30",
      unit: true,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
    },
  ];

  return {
    findFormName: function (MRP) {
      var Form = [];
      // var mainForm = {
      //   header: "",
      //   form: Packaging,
      // };
      // Process the data or perform any logic here
      switch (MRP) {
        case "R01":
          // Form.push(mainForm);
          Form.push({
            form: BaseOil,
          });
          break;
        case "R02":
          // Form.push(mainForm);
          Form.push({
            header: "Plan",
            form: AdditivePlan,
          });
          Form.push({
            header: "Actual",
            form: AdditiveActual,
          });
          break;
        case "P01":
          // Form.push(mainForm);
          break;
        case "S01":
          // Form.push(mainForm);
          break;
        case "I01":
          // Form.push(mainForm);
          break;
      }
      return Form;
    },
  };

  // function findFormName(MRP) {
  //   var Form;
  //   switch (MRP) {
  //     case "R01":
  //       Form = BaseOil;
  //       break;
  //     case "R02":
  //       Form = Additive;
  //       break;
  //     case "P01":
  //       Form = Packaging;
  //       break;
  //     case "S01":
  //       break;
  //   }
  //   return Form;
  // };
});
