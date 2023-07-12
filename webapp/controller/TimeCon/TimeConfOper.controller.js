sap.ui.define(["sap/ui/core/mvc/Controller",
"sap/ui/model/json/JSONModel"], function (BaseController,JSONModel) {
  "use strict";

  return BaseController.extend("zppe0021.controller.TimeCon.TimeConfOper", {
    onInit() {
      // debugger;

      console.log("ss_oModel_tem", sap.ui.getCore().getModel("Product_tem"));
      var oDataModel = sap.ui.getCore().getModel("Product_tem");
      
      var omodel = new JSONModel(oDataModel.oData[1])

      // var Model = oDataModel.getModel().getProperty(oDataModel.getPath())
      this.getView().setModel(omodel, "Product");
      console.log(this.getView())
    },
    onPOPress: function (oEvent) {
      var getmodel = this.getView();
      var v_part = getmodel.getElementBinding("Product").getPath();

      console.log(oEvent);
      var oCell = oEvent.getSource().getBindingContext("Product");
      // var oCell = oEvent.getSource().getBindingContext("Product").getProperty();

      var getItem = oCell.getModel().getProperty(oCell.getPath());
      // console.log(getItem)



        
        
      console.log("s_G_Router",sap.ui.getCore().getModel("G_Router"));

      
      // sap.ui.getCore().getModel("G_Router").navTo("RouteTimeConfOper",{PO:1,
      sap.ui.getCore().getModel("G_Router").navTo("RouteDetailItem",{
        PO:1,
        para: 2,
        Item: 'TimeCon',
        ItemNo: 4, })

// debugger

      // var oEventBus = sap.ui.getCore().getEventBus();
      // oEventBus.publish("SubItem", "getItem", {
      //   ItemNo: 0,
      // });

      // var oEntry = [
      //   {
      //     Order : "1234567890",
      //     ItemNo : "00001"
      //   },
      //   {
      //     Order : "1234567890",
      //     ItemNo : "00002"
      //   }
      // ];

      // var oDataModel = this.getView().getModel("ZPPE002_Product");

      // debugger
      // var oEntry_item = {};
      // oEntry_item.Order = "1234567890";
      // oEntry_item.ItemNo = "00001";

      // console.log(oEntry_item);

      //  oDataModel.create("/ZPPE002LogSet", oEntry_item, {
      //    success: function(oData, response) {
      //      console.log("response",element.ItemNo, response)
      //    },
      //    error: function(oError) {
      //    console.log("oError",element.ItemNo,oError);
      //    }
      //  });
    },
  });
});
