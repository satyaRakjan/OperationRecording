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

    return BaseController.extend("zppe0021.controller.GI.GI", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteGI")
          .attachPatternMatched(this._onProductMatched, this);

        // this.setID = "GI.GI";
        // this.objPage = this.getView().byId(this.setID);
        // this.getForm = this.getView().byId("form" + this.setID);
      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._refreshView();
        // this._Item = oEvent.getParameter("arguments").Item;
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this.getView().setModel(this._oModel);
        this.oRouter = this.getOwnerComponent().getRouter();
        var oView = this.getView();

        this._ProductCodeDialog = Fragment.load({
          id: this.createId("ProductCode"),
          name: "zppe0021.view.fragment.filterProductCode",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
        var oFilter = [new Filter("ProductionOrder", "EQ", this._POId)];
        var getOdata = this.fetchOdata("ComponentListReserSet", oFilter);
        var oDataCopie = [];
        getOdata
          .then(
            function (data) {
              console.log(data.results);
              oDataCopie = [...data.results];
              // console.log(data.results);
              var oModel = new JSONModel({
                title: "GI",
                PO: this._POId,
                ComponentList: oDataCopie,
              });
              this.getView().setModel(oModel, "GI");
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
        // var getOdata = [];
        // this._oModel.read("/" + "ComponentListReserSet" + "?", {
        //   filters: oFilter,
        //   method: "GET",
        //   success: (oData, respon) => {
        //     console.log(oData.results);
        //     // getOdata = JSON.parse(JSON.stringify(oData.results));
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });

        // var tableGI = this.getView().byId("tableGI");
        // var oBinding = tableGI.getBinding("items");
        // var getFilter = [new Filter("ProductionOrder", "EQ", this._POId)];
        // oBinding.filter(getFilter);

        // this.getView().setModel(oJSOmodel, "mFlushing_COPY");
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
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
        var getPageTitle = this.getView().byId("ObjectPageSectionGI");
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
        var oCell = oEvent.getSource().getBindingContext("GI");
        console.log(oCell.getObject());
        var ProductCode = oCell.getProperty("ProductCode");

        //MRPController คือตัวบอกว่าจะแสดงหน้าจอ batch ยังไงตามด้านบนที่พี่ชัยบอก
        var MRPController = oCell.getProperty("MRPController");
        //กรณี component ที่มี RequirementQty ก่อนหน้า ถ้าไม่มีข้อมูล Return กลับไปให้ ให้เอาข้อมูลจากหน้า ComponentList มาแสดง
        var reqQty = oCell.getProperty("RequirementQty");
        var widQty = oCell.getProperty("WithdrawalQty");
        var StorageLocation = oCell.getProperty("StorageLocation");

        // if (StorageLocation == "") {
        //   StorageLocation = 0;
        // }
        // debugger;
        this.getOwnerComponent()
          .getModel("GIModel")
          .setProperty("/component", oCell.getObject(), null, true);
        this.oRouter.navTo("RouteGIBatch", {
          Plant: this._Plant,
          PO: this._POId,
          PC: ProductCode,
          // StroLo: StorageLocation,
        });

        // this.oRouter = this.getOwnerComponent().getRouter();
        // var oFilter = [
        //   new Filter("Order", "EQ", this._POId),
        //   new Filter("TransType", "EQ", "01"),
        //   ,
        //   new Filter("Material", "EQ", ProductCode),
        // ];
        // this._oModel.read("/" + "ZPPE002LogSet" + "?", {
        //   filters: oFilter,
        //   method: "GET",
        //   success: (oData, respon) => {
        //     console.log(oData.results);
        //     // console.log(respon);
        //   },
        //   error: (oError) => {
        //     console.log(oError);
        //   },
        // });
        // oData["ComponentListReserSet(ProductionOrder='110000000001',ProductCode='J000000001',StorageLocation='1001')"]
      },
      // _onEditForm: function () {
      //   this.objPage.setShowFooter(true);
      //   var oEventBus = sap.ui.getCore().getEventBus();
      //   oEventBus.publish("SubItemDetail", "getForm", {
      //     getForm: this.getForm,
      //     edite: true,
      //   });
      // },
      // _onViewForm: function () {
      //   this.objPage.setShowFooter(false);
      //   var oEventBus = sap.ui.getCore().getEventBus();
      //   oEventBus.publish("SubItemDetail", "getForm", {
      //     getForm: this.getForm,
      //     edite: false,
      //   });
      // },
      // _onSavePress: function () {
      //   this.objPage.setShowFooter(false);
      //   var oEventBus = sap.ui.getCore().getEventBus();
      //   oEventBus.publish("SubItemDetail", "getForm", {
      //     getForm: this.getForm,
      //     edite: false,
      //   });
      // },
      // _onCancelPress: function () {
      //   this.objPage.setShowFooter(false);
      //   var oEventBus = sap.ui.getCore().getEventBus();
      //   oEventBus.publish("SubItemDetail", "getForm", {
      //     getForm: this.getForm,
      //     edite: false,
      //   });
      // },
    });
  }
);
