sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
  ],
  function (BaseController, JSONModel, Filter, FilterOperator, Fragment) {
    "use strict";

    return BaseController.extend("zppe0021.controller.GR.GR", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteGR")
          .attachPatternMatched(this._onProductMatched, this);

        // this.setID = "GI.GI";
        // this.objPage = this.getView().byId(this.setID);
        // this.getForm = this.getView().byId("form" + this.setID);
      },
      _onProductMatched: function (oEvent) {
        this.oRouter = this.getOwnerComponent().getRouter();
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._refreshView();
        // this._Item = oEvent.getParameter("arguments").Item;
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getView().setModel(this._oModel);
        var oView = this.getView();
        this._ProductCodeDialog = Fragment.load({
          id: this.createId("ProductCode"),
          name: "zppe0021.view.fragment.filterProductCode",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        var oModel = new JSONModel({
          title: "GR",
          PO: this._POId,
        });
        this.getView().setModel(oModel, "GR");
      },
      _handleAdd: function (oEvent) {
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
        // ,filters :[ { path : 'Plant', operator : 'EQ', value1 : '2001'}]
      },
      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("ObjectPageSectionGR");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setTitle("Order Components(" + count + ")");
      },
      _onProductCodeHelpRequest: function (oEvent) {
        var sInputValue = oEvent.getSource().getValue();
        var ProductCodeDialog = Fragment.byId(
          this.createId("ProductCode"),
          "ProductCodeDialog"
        );

        var oBinding = ProductCodeDialog.getBinding("items");
        var getFilter = [new Filter("Plant", "EQ", this._Plant)];

        oBinding.filter(getFilter);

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

      _onCompoConfirm: function (oEvent) {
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

        inPutDialog.setValue();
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
        var inPutDialog = Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        );
        inPutDialog.setValue();
        this.oDialog.close();
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext();
        // var oCell = oEvent.getSource().getBindingContext("GR");
        var Order = oCell.getProperty("ProductCode");
        this.oRouter.navTo("RouteGRBatch", {
          Plant: this._Plant,
          PO: this._POId,
          Order: Order,
        });
      },

      _onEditForm: function () {
        // this.objPage.setShowFooter(true);
      },
      _onViewForm: function () {
        // this.objPage.setShowFooter(false);
      },
      _onSavePress: function () {
        // this.objPage.setShowFooter(false);
      },
    });
  }
);
