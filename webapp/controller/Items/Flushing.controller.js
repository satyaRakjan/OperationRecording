sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
  ],

  function (BaseController, Filter, FilterOperator, JSONModel) {
    "use strict";

    return BaseController.extend("zppe0021.controller.Items.Flushing", {
      onInit() {


        console.log("Flushing");
        var oModel = sap.ui.getCore().getModel("G_ZPPE002_Product"); //sap.ui.getCore().getModel("ZPPE002_Product")
        this.getView().setModel(oModel, "mFlushing");

        var oFilter = new Filter("TransType", FilterOperator.EQ, "03");

        // Read data with filter
        oModel.read("/ZPPE002LogSet", {
          filters: [oFilter],
          success: function (data, response) {
            // Handle the data received in the success callback
            // console.log(data); // You can process the data or perform any other operations
            // console.log('data.results', data.results);


            this.dFlushing = data.results;
            // Set the filtered data in the view's model
            this.getView().getModel("mFlushing").setProperty("/ZPPE002LogSet", data.results);


            //--- Set Filter Binding in Table in XML
            var getTabel = this.getView().byId("tb_Flushing");

            var oBinding = getTabel.getBinding("items");
            oBinding.filter(oFilter);


            // Replace "/filteredData" with the desired property path in your view's model
          }.bind(this),
          error: function (error) {
            // Handle errors in the error callback
            console.error("Error:", error);
          }
        });

      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Product");
        var getItem = oCell.getModel().getProperty(oCell.getPath());

        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItem", "getItem", {
          ItemNo: getItem.ItemNo
        });
      },
      _handleAdd: function () {
        debugger

        console.log(this.dFlushing);
        var oModel = this.getView().getModel("mFlushing");


        var oJSOmodel = new JSONModel(oModel)



        var aData = oModel.getProperty("/ZPPE002LogSet") || [];

        var oNewData = {
          Order: "110000000001",
          ItemNo: "00002",
          TransType: "03",
          Material: "J000000001",
          ItemText: "J000000001 Description"
        };

        this.dFlushing.push(oNewData);


        oModel.setProperty("/ZPPE002LogSet", this.dFlushing);


        // this.getView().getModel("mFlushing").refresh(true);







        // if (!this.oMPDialog) {
        //   this.oMPDialog = this.loadFragment({
        //     id: this.createId("addPoFragment"),
        //     name: "zppe0021.view.fragment.addFlushing",
        //     autoPrefixId: false,
        //   });
        // }
        // this.oMPDialog.then(
        //   function (oDialog) {
        //     this.oDialog = oDialog;
        //     this.oDialog.open();
        //   }.bind(this)
        // );
      },


      _handleDelete: function (oEvent) {

        debugger;
        var lt_items = oEvent.getSource().getBindingContext("ZPPE002Log");










      },


      _onSavePress: function (oEvent) {

          // -- Test Data 
          var oDataModel = this.getView().getModel("ZPPE002_Product");
          // -- - Post Data Odata
          var oEntry_item = {};
          oEntry_item.Order = "110000000001";
          oEntry_item.ItemNo = "00001";
          oEntry_item.TransType = "03";
          oEntry_item.Material = "J000000001";
          oEntry_item.ItemText = "J000000001 Description";
          oEntry_item.Location = "1001";
          oEntry_item.Qty = "50";
          oEntry_item.Unit = "L";

          console.log(oEntry_item);

          oDataModel.create("/ZPPE002LogSet", oEntry_item, {
            success: function (oData, response) {
              console.log("response", response)
              oDataModel.refresh(true);
            },
            error: function (oError) {
              console.log("oError", oError);
            }
          });

        }

        ,
      _onSearchTable: function (oEvent) {
        var aFilters = [];
        var sQuery = oEvent.getSource().getValue();
        if (sQuery && sQuery.length > 0) {
          var filter = new Filter(
            "productionOrder",
            FilterOperator.Contains,
            sQuery
          );
          aFilters.push(filter);
        }

        // update list binding
        var oElementTable = sap.ui.core.Fragment.byId(
          this.createId("addFlushingFragment"),
          "_addFlushingtable"
        );
        var oBinding = oElementTable.getBinding("items");
        oBinding.filter(aFilters);
      },
      _onCancelButtonPress: function () {
        this.oDialog.close();
      },
      _onAddComponent: function () {
        this.oDialog.close();
      },
      _onCloseDialog: function () {
        this.oDialog.close();
      },


      onDetailPass: function (oEvent) {
        console.log(oEvent);


        var lt_cloumn = this.getView().byId("tb_Flushing").getColumns()

        for (var i = 2; i < lt_cloumn.length - 2; i++) {
          this.getView().byId("tb_Flushing").getColumns()[i].setVisible(!lt_cloumn[i].getVisible());

        };


        if (oEvent.getSource().getIcon() == 'sap-icon://slim-arrow-down') {
          oEvent.getSource().setIcon('sap-icon://slim-arrow-right');
        } else {
          oEvent.getSource().setIcon('sap-icon://slim-arrow-down');
        }


      },

    });
  });