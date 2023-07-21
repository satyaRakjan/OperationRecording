sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/mvc/XMLView",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
  ],
  function (
    BaseController,
    JSONModel,
    XMLView,
    Filter,
    FilterOperator,
    Fragment
  ) {
    "use strict";

    return BaseController.extend("zppe0021.controller.Item", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteItem")
          .attachPatternMatched(this._onProductMatched, this);

        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.subscribe("SubItem", "getItem", this._onItemPress, this);
        oEventBus.subscribe("SubItem", "newComonent", this.__handleAdd, this);
        var oView = this.getView();
        this._ProductCodeDialog = Fragment.load({
          id: this.createId("filterPlant"),
          name: "zppe0021.view.fragment.filterProductCode",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },
      _onProductMatched: function (oEvent) {
        this._para = oEvent.getParameter("arguments").para;
        this._POId = oEvent.getParameter("arguments").PO;
        this._Item = oEvent.getParameter("arguments").Item;
        this.Product = this.getOwnerComponent().getModel("Product");
        const foundID = this.Product.oData.findIndex(
          (element) => element.productionOrder == this._POId
        );
        // var oFilter = [];
        // oFilter.push(
        //   new Filter("ProductionOrder", FilterOperator.EQ, this._POId)
        // );
        // this._oModel.read("/" + "ComponentListReserSet" + "?", {
        //   filters: oFilter,
        //   method: "GET",
        //   success: (oData, respon) => {
        //     console.log(oData);
        //     console.log(respon);
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });
        // this.getView().bindElement("Product>/" + foundID);

        // var oEntry_item = {};
        // oEntry_item.Order = "1234567891";
        // oEntry_item.ItemNo = "00001";

        // this._oModel.create("/ZPPE002LogSet", oEntry_item, {
        //   success: function (oData, response) {
        //     console.log("response", element.ItemNo, response);
        //   },
        //   error: function (oError) {
        //     console.log("oError", element.ItemNo, oError);
        //   },
        // });

        var viewName, setTiltle, getTable, oBinding, setfilter;
        switch (this._Item) {
          case "GI":
            viewName = "zppe0021.view.Items.GI";
            setTiltle = "GI";
            break;
          case "GR":
            viewName = "zppe0021.view.Items.GR";
            setTiltle = "GR";
            break;
          case "Flushing":
            viewName = "zppe0021.view.Items.Flushing";
            setTiltle = "Flushing";
            break;
          case "DamageP":
            viewName = "zppe0021.view.Items.DamageP";
            setTiltle = "Damaged Package";
            break;
          case "TimeCon":
            // viewName = "zppe0021.view.Items.TimeCon";
            viewName = "zppe0021.view.TimeCon.TimeConfOper";
            setTiltle = "Time Confirmation";
            break;
        }

        var oContainerLayout = this.getView().byId("containerLayout");
        var sNestedViewName = viewName;
        var that = this;
        XMLView.create({
          viewName: sNestedViewName,
        }).then(function (oNestedView) {
          oContainerLayout.removeAllContent();
          oContainerLayout.addContent(oNestedView);
          if (that._Item == "GI") {
            var getTable = oNestedView.byId("tableGI");
            var oBinding = getTable.getBinding("items");
            var setfilter = new Filter(
              "ProductionOrder",
              FilterOperator.EQ,
              that._POId
            );
            oBinding.filter(setfilter);
            // console.log(oBinding.getKeys());
          }
          // if (getTable) {
          //   getTable = this.getView().byId("tableGI");
          //   oBinding = getTable.getBinding("items");
          //   oBinding.filter(setfilter);

          // }
          oNestedView.bindElement("Product>/" + foundID);
        });

        var oModel = new JSONModel({
          title: setTiltle,
          PO: this._POId,
        });

        this.getView().setModel(oModel, "setName");
      },

      __handleAdd: function (sChanel, sEvent, oData) {
        // var getFilter = sap.ui.getCore().getModel("goabalFilter");
        // var oFilter = [];
        // oFilter.push(new Filter("Plant", FilterOperator.EQ, "2001"));
        // this._oModel.read("/" + "ProductListSet" + "?", {
        //   filters: oFilter,
        //   method: "GET",
        //   success: (oData, respon) => {
        //     console.log(oData);
        //     // console.log(respon);
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });

        if (!this.oMPDialog) {
          this.oMPDialog = this.loadFragment({
            id: this.createId("addPoFragment"),
            name: "zppe0021.view.fragment.addComponent",
            autoPrefixId: false,
          });
        }
        this.oMPDialog.then(
          function (oDialog) {
            this.oDialog = oDialog;
            this.oDialog.open();
          }.bind(this)
        );
      },

      _onProductCodeHelpRequest: function (oEvent) {
        var sInputValue = oEvent.getSource().getValue();

        this._ProductCodeDialog.then(function (oDialog) {
          oDialog
            .getBinding("items")
            .filter([
              new Filter("ProductCode", FilterOperator.Contains, sInputValue),
            ]);
          oDialog.open(sInputValue);
        });
      },

      _onCompoSearch: function (oEvent) {
        var sValue = oEvent.getParameter("value");
        var oFilter = new Filter(
          "ProductCode",
          FilterOperator.Contains,
          sValue
        );
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter([oFilter]);
      },

      _onCompoClose: function (oEvent) {
        var oSelectedItem = oEvent.getParameter("selectedContexts")[0];
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        ).setValue(oSelectedItem.getProperty("ProductCode"));
        // this.getView().byId("PlantInput").setValue(oSelectedItem.getTitle());
      },

      _onSaveButtonPress: function (event) {
        var inPutDialog = Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        );

        console.log(inPutDialog);

        // var oEntry = oItem.getBindingContext("yourODataModel").getObject();
        // var getObject = tableDialog
        //   .getSelectedItem()
        //   .getBindingContext()
        //   .getObject();
        // let copyObj = {
        //   ...getObject,
        // };
        // delete copyObj["__metadata"];
        // console.log(copyObj);
        // console.log(
        //   tableDialog.getSelectedItem().getBindingContext().getObject()
        // );

        // this._oModel.create("/ZPPE002LogSet", copyObj, {
        //   success: function (oData, response) {
        //     alert(response);
        //   },
        //   error: function (oError) {
        //     console.log("oError", oError);
        //   },
        // });
        this.oDialog.close();
      },
      _onCancelButtonPress: function (sEvent) {
        this.oDialog.close();
      },
      _onItemPress: function (sChanel, sEvent, oData) {
        console.log(oData);
        this.oRouter.navTo("RouteDetailItem", {
          PO: this._POId,
          para: this._para,
          Item: this._Item,
          ItemNo: 0,
        });
      },
    });
  }
);
