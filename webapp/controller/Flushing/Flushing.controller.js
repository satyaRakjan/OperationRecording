sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/format/DateFormat",
    "sap/ui/core/message/Message",
    "sap/ui/core/library",
    "zppe0021/controller/Flushing/component/FlushingForm",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/ui/layout/form/Form",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/ui/model/Sorter",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Fragment,
    MessageBox,
    DateFormat,
    Message,
    library,
    FlushingForm,
    Label,
    Text,
    Input,
    Form,
    FormContainer,
    FormElement,
    Sorter
  ) {
    "use strict";
    var oDateFormat = DateFormat.getInstance({
      pattern: "yyyyMMdd",
      style: "medium",
      // calendarType: "Buddhist",
    });
    var oDateFormatDisplay = DateFormat.getInstance({
      pattern: "dd-MM-yyyy",
      style: "medium",
      // calendarType: "Buddhist",
    });
    var DocDateFormat = DateFormat.getInstance({ pattern: "MMddyyyy" });

    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.Flushing.Flushing", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
        });
        this.getView().setModel(oModel, "Flushing");
        this.oRouter
          .getRoute("RouteFlushing")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();

        this._MessageNoti = Fragment.load({
          id: this.createId("MessageNoti"),
          name: "zppe0021.view.fragment.MessageNoti",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._StroageDialog = Fragment.load({
          id: this.createId("filterStroage"),
          name: "zppe0021.view.fragment.filterStorageLocation",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchNoDialog = Fragment.load({
          id: this.createId("filterBatch"),
          name: "zppe0021.view.fragment.filterBatchNo",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._ProductCodeDialog = Fragment.load({
          id: this.createId("ProductCode"),
          name: "zppe0021.view.fragment.filterProductCode",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchDialog = Fragment.load({
          id: this.createId("BatchDialog"),
          name: "zppe0021.view.fragment.batchDialog",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._addBatchDialog = Fragment.load({
          id: this.createId("addBatchDialog"),
          name: "zppe0021.view.fragment.addBatch",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._PassDB = this.getOwnerComponent()
          .getModel("ListPOModel")
          .getProperty("/component");

        console.log(this._PassDB);
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        var oModel = this.getView().getModel("Flushing");
        // oModel.setProperty("/ComponentTemp", []);
        // var oFilter = [new Filter("ProductionOrder", "EQ", this._POId)];

        var filterPlant = [new Filter("Plant", "EQ", this._Plant)];
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "03"),
        ];

        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getStorageList = this.fetchOdata("SlocHelpSet", filterPlant);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterPlant);
        var getProductList = this.fetchOdata("ProductListSet", filterPlant);

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);

              var Order = this._POId,
                ComponentTemp = oModel
                  .getProperty("/ComponentTemp")
                  .filter(function (component) {
                    return component.Order === Order;
                  });
              var addTempToDataCopie = oDataCopie.concat([...ComponentTemp]);

              oModel.setProperty("/PO", this._POId);
              oModel.setProperty("/ComponentList", addTempToDataCopie);
              this.refreshTable(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getStorageList
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              oModel.setProperty("/StorageList", oDataCopie);
              var TableFilterStroage = Fragment.byId(
                this.createId("filterStroage"),
                "StorageLocationDialog"
              );

              TableFilterStroage.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getBatchHelpList
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              oModel.setProperty("/BatchHelpList", oDataCopie);
              var TableFilterBatch = Fragment.byId(
                this.createId("filterBatch"),
                "BatchNoDialog"
              );

              TableFilterBatch.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getProductList
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);
              oModel.setProperty("/ProductCodeList", oDataCopie);
              var TableFilterProduct = Fragment.byId(
                this.createId("ProductCode"),
                "ProductCodeDialog"
              );

              TableFilterProduct.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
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
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msgList = [];
        var msg;
        if (oType === "Post") {
          msg = "โพสต์";
        } else if (oType === "Delete") {
          msg = "ลบ";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {
              oData.ItemSet.results.forEach((item) => {
                var message = {
                  title: "Material: " + item.Material,
                  subtitle: "รายการ: " + item.ItemNo,
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description:
                    "Material: " +
                    item.Material +
                    " รายการ :" +
                    item.ItemNo +
                    " " +
                    msg +
                    "สำเร็จ",
                };

                msgList.push(message);
              });
              resolve(msgList);
            },
            error: (oError) => {
              console.log(oError);
              reject(
                new Message({
                  message: "Error ",
                  type: MessageType.Error,
                  description: msg + "ไม่สำเร็จ",
                })
              );
            },
          });
        });
      },
      refreshTable: function (oModel) {
        oModel.refresh(true);
        var tableFlushing = this.getView().byId("tableFlushing");
        var oBinding = tableFlushing.getBinding("items");
        var oSorter = [
          new Sorter("temp", false),
          new Sorter("Material", false),
        ];

        var getFilter = [new Filter("DeleteFlag", "NE", true)];

        oBinding.filter(getFilter);
        oBinding.sort(oSorter);
      },
      FormatCostCenter: function (sVal) {
        console.log(sVal);
        var result = sVal.replace(/^0+/, "");
        return result;
      },
      _handleAdd: function (oEvent) {
        console.log(this._PassDB);
        var newBatch = {
          Batch: "",
          BatchFlag: false,
          DeleteFlag: false,
          DocDate: this._PassDB.ScheduledDate,
          ItemNo: "",
          ItemText: "",
          Location: "",
          Material: "",
          InOut: false,
          MRPController: "",
          // ProductName: this._PassDB.ProductName,
          Order: this._POId,
          Plant: this._Plant,
          PostingDate: "00000000",
          Qty: "0.000",
          TransType: "03",
          Unit: "L",
          ProdnSup: "",
          OrderType: this._PassDB.OrderType,
          temp: true,
        };
        var batchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );

        var getFormat = this._setFormatForm(newBatch, "addNew");

        var oDialogModel = new JSONModel(newBatch);

        batchForm.removeAllFormContainers();
        batchForm.addFormContainer(getFormat);
        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.open();
          }.bind(this)
        );

        // if (!this.oMPDialog) {
        //   this.oMPDialog = this.loadFragment({
        //     id: this.createId("addPoFragment"),
        //     name: "zppe0021.view.fragment.addComponent",
        //     controller: this,
        //   });
        // }

        // this.oMPDialog.then(
        //   function (oDialog) {
        //     this.oDialog = oDialog;
        //     this.oDialog.open();
        //     Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(
        //       false
        //     );
        //   }.bind(this)
        // );
      },
      _onAddNewBatch: function (oEvent) {
        var addBatchModel = this.oBatchDialog.getModel();
        var BatchObj = addBatchModel.getObject("/");
        var oModel = this.getView().getModel("Flushing");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");

        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );
        var checkValidate = [];
        var Material = this._FormElement(AddbatchForm, 0, 1).getAggregation(
          "items"
        )[0];
        var StroageLocation = this._FormElement(AddbatchForm, 0, 2);
        var BatchNo = this._FormElement(AddbatchForm, 0, 3);
        if (BatchObj.BatchFlag == true) {
          if (BatchObj.Batch !== "") {
            BatchNo.setValueState("None");
            checkValidate.push(true);
          } else {
            BatchNo.setValueState("Error");
            BatchNo.setValueStateText("โปรดระบุ Batch No.");
            checkValidate.push(false);
          }
          if (BatchObj.Location !== "") {
            StroageLocation.setValueState("None");
            checkValidate.push(true);
          } else {
            StroageLocation.setValueState("Error");
            StroageLocation.setValueStateText("โปรดระบุ StroageLocation");
            checkValidate.push(false);
          }
        }

        if (BatchObj.Material !== "") {
          Material.setValueState("None");
          checkValidate.push(true);
        } else {
          Material.setValueState("Error");
          Material.setValueStateText("โปรดระบุ Material");
          checkValidate.push(false);
        }

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          ComponentList.push(BatchObj);
          ComponentTemp.push(BatchObj);
          oModel.refresh(true);
          this.oBatchDialog.close();
        }
        // ComponentList.push(BatchObj);
        // oModel.refresh(true);
        // this.oBatchDialog.close();
      },

      _FormElement: function (SForm, sIndex1, sIndex2) {
        // console.log(batchForm.getAggregation("formContainers"));
        var feildElement = SForm.getAggregation("formContainers")
          [sIndex1].getAggregation("formElements")
          [sIndex2].getAggregation("fields")[0];
        return feildElement;
      },

      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },
      _handleEdit: function (oEvent) {
        var FlushingPage = this.getView().byId("Flushing"),
          footerState = FlushingPage.getShowFooter() ? false : true;
        FlushingPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },
      _onCancel: function (oEvent) {
        var FlushingPage = this.getView().byId("Flushing"),
          TableFlushing = this.getView().byId("tableFlushing");
        FlushingPage.setShowFooter(false);
        TableFlushing.setMode("None");
      },
      onSelectionChange: function (oEvent) {},

      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setText("Components(" + count + ")");
      },
      _onHelpRequest: function (oEvent, oDailogName) {
        var sInputValue = oEvent.getSource().getValue();
        if (oDailogName == "Code") {
          this._ProductCodeDialog.then(function (oDialog) {
            oDialog.open(sInputValue);
          });
        }
      },

      onValueHelpBatchNo: function (oEvent) {
        var batchDialogModel = this.oBatchDialog.getModel();
        var oFilter = [
          new Filter(
            "StorageLocation",
            FilterOperator.Contains,
            batchDialogModel.getProperty("/Location")
          ),
          new Filter(
            "ProductCode",
            FilterOperator.Contains,
            batchDialogModel.getProperty("/Material")
          ),
        ];
        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpStorage: function (oEvent) {
        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      onValueHelpProductCode: function (oEvent) {
        // this.setProductCode = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        this._ProductCodeDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(
            new Filter("StorageLocation", FilterOperator.Contains, sValue)
          );
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
        } else if (oDailogName == "Code") {
          oFilter.push(
            new Filter("ProductCode", FilterOperator.Contains, sValue)
          );
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },

      _onFilterConfirm: function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
        }
        // if (typeof this.oAddBatchDialog.getModel()) {
        //   var addDialogModel = this.oAddBatchDialog.getModel();
        // }

        var getObj = oSelectedItem[0].getObject();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oDailogName == "Stroage") {
          batchDialogModel.setProperty("/Location", getObj.StorageLocation);
          // this.setStroageLocate.setValue(
          //   oSelectedItem[0].getProperty("StorageLocation")
          // );
        } else if (oDailogName == "Batch") {
          // var getBatchObj = oSelectedItem[0].getObject();
          batchDialogModel.setProperty("/Batch", getObj.Batch);
          batchDialogModel.setProperty("/Location", getObj.StorageLocation);
          batchDialogModel.setProperty("/Material", getObj.ProductCode);
          if (batchDialogModel.getProperty("/temp") == true) {
            batchDialogModel.setProperty(
              "/ItemNo",
              this.generateRunningItemNo(getObj.ProductCode)
            );
          }

          var oModel = this.getView().getModel("Flushing");
          var productCodeList = oModel.getProperty("/ProductCodeList");
          var filteredProducts = productCodeList.find(
            (product) => product.ProductCode === getObj.ProductCode
          );
          batchDialogModel.setProperty("/ProdnSup", filteredProducts.ProdnSup);
          batchDialogModel.setProperty(
            "/MRPController",
            filteredProducts.MRPController
          );
          console.log(filteredProducts.ProdnSup);
          // if (this.setBatchNo.getValue() == "") {
          //   this.setStroageHelp.setValue(
          //     oSelectedItem[0].getProperty("StorageLocation")
          //   );

          //   this.setBatchNo.setValue(getBatchObj.Batch);
          // } else {
          //   this.setBatchNo.setValue(getBatchObj.Batch);
          // }
        } else if (oDailogName == "Code") {
          batchDialogModel.setProperty("/Material", getObj.ProductCode);
          batchDialogModel.setProperty("/BatchFlag", getObj.BatchFlag);
          batchDialogModel.setProperty(
            "/ItemNo",
            this.generateRunningItemNo(getObj.ProductCode)
          );
          batchDialogModel.setProperty("/MRPController", getObj.MRPController);
          batchDialogModel.setProperty("/ProdnSup", getObj.ProdnSup);
          // if (typeof oSelectedItem !== "undefined") {
          //   Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(
          //     true
          //   );

          //   var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
          //   ProductCodeIuput.setValue(
          //     oSelectedItem[0].getProperty("ProductCode")
          //   );
          //   console.log(ProductCodeIuput);
          //   console.log(oSelectedItem[0].getProperty("ProductCode"));
          //   var ProductDes = this._getFragMentbyID("ProductDes");
          //   ProductDes.setValue(oSelectedItem[0].getProperty("ProductDesc"));

          //   var ReqDate = this._getFragMentbyID("ReqDate");
          //   ReqDate.setValue(oDateFormat.format(new Date()));
          //   this._getPoCodeObject = oSelectedItem[0];
          // }

          // batchDialogModel.setProperty("/Material", getObj.ProductCode);

          // batchDialogModel.setProperty("/Unit", getObj.Unit);
          // this.setProductCode.setValue(
          //   oSelectedItem[0].getProperty("ProductCode")
          // );
        }
      },
      _getFragMentbyID: function (sID) {
        var result = Fragment.byId(this.createId("addPoFragment"), sID);
        return result;
      },
      _onSaveButtonPress: function (event) {
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        console.log(ProductCodeIuput);
        if (ProductCodeIuput.getValue() == "") {
          ProductCodeIuput.setValueState("Error");
        } else {
          ProductCodeIuput.setValueState("None");

          var oModel = this.getView().getModel("Flushing");
          var aComponentListTemp = oModel.getProperty("/ComponentTemp");
          var aComponentList = oModel.getProperty("/ComponentList");
          var newBatch = {
            Batch: "",
            DeleteFlag: false,
            DocDate: oDateFormat.format(new Date()),
            ItemNo: this.generateRunningItemNo(ProductCodeIuput.getValue()),
            ItemText: "",
            Location: "",
            Material: ProductCodeIuput.getValue(),
            InOut: false,
            // ProductName: this._PassDB.ProductName,
            Order: this._POId,
            Plant: this._Plant,
            PostingDate: "00000000",
            Qty: "0.000",
            TransType: "03",
            Unit: "L",
            OrderType: this._PassDB.OrderType,
            temp: true,
          };
          aComponentListTemp.push(newBatch);
          aComponentList.push(newBatch);
          console.log(newBatch);
          this.refreshTable(oModel);
          this.oDialog.close();
        }
      },
      _handleDelete: async function (oEvent) {
        var oTable = this.getView().byId("tableFlushing");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var delList = [];
        aSelectedItems.forEach(function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("Flushing");
          var sItemPath = oContext.getObject();
          var copieObject = {
            ...sItemPath,
          };
          if (sItemPath.temp == true) {
            var aItems = oModel.getProperty("/ComponentTemp");
            var iIndexToRemove = aItems.findIndex(function (item) {
              return item === sItemPath;
            });
            if (iIndexToRemove !== -1) {
              aItems.splice(iIndexToRemove, 1);
              oModel.setProperty("/ComponentTemp", aItems);
              oMessage = {
                title: "รายการ: " + sItemPath.Material,
                subtitle: "",
                type: MessageType.Success,
                message: "ลบสำเร็จ",
                description: "รายการ: " + sItemPath.Material + "ลบสำเร็จ",
              };

              getNotis.push(oMessage);
            }
          } else {
            copieObject["DeleteFlag"] = true;

            if (copieObject["DeleteFlag"] === true) {
              delList.push(copieObject);
            }
          }
        });

        if (delList.length > 0) {
          var result = await that.createOdata(
            "ZPPE002LogSet",
            { ItemSet: delList },
            "Delete"
          );
          // console.log(result);
          result.forEach((msg, index) => {
            getNotis.push(msg);
            if (aSelectedItems.length == index + 1) {
              console.log(msg);
              that._handleRefresh(oModel);
            }
          });
        } else {
          that._handleRefresh(oModel);
        }
      },
      _handlePost: async function (oEvent) {
        var getList = this.getView().byId("tableFlushing");
        var aSelectedItems = getList.getSelectedItems();

        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        var postlist = [];
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("Flushing");
          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };
          delete copieObject.temp;
          delete copieObject.ItemSet;
          delete copieObject.__metadata;

          if (oSelectedObject.temp === true) {
            const indexTemp = ComponentTemp.findIndex(
              (item) => item.ItemNo === oSelectedObject.ItemNo
            );
            ComponentTemp.splice(indexTemp, 1);
          }

          copieObject.PostingDate = oDateFormat.format(new Date());

          if (copieObject.Material !== "") {
            if (copieObject.ItemNo !== "") {
              postlist.push(copieObject);
            }
          }
        });
        var result = await that.createOdata(
          "ZPPE002LogSet",
          { ItemSet: postlist },
          "Post"
        );
        if (postlist.length > 0) {
          result.forEach((msg, index) => {
            getNotis.push(msg);
            if (aSelectedItems.length == index + 1) {
              that._handleRefresh(oModel);
            }
          });
        }
      },
      generateRunningItemNo: function (oMaterial) {
        var highestItemNo = 0;
        var oModel = this.getView().getModel("Flushing");
        var getListItem = oModel.getProperty("/ComponentList");
        var filteredMaterial = getListItem.filter(
          (item) => item.Material === oMaterial
        );
        filteredMaterial.forEach(function (obj) {
          var itemNo = parseInt(obj.ItemNo, 10);
          if (!isNaN(itemNo) && itemNo > highestItemNo) {
            highestItemNo = itemNo;
          }
        });
        var runningItemNo = (highestItemNo + 1).toString().padStart(5, "0");
        // this.oBatchDialog.getModel().setProperty("/ItemNo", runningItemNo);
        return runningItemNo;
      },
      _handleRefresh: function (oModel) {
        this._refreshView();
        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_Message"
        );
        oMessagePopover.setModel(oModel);
      },
      _onCancelButtonPress: function (sEvent) {
        var inPutDialog = Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        );
        inPutDialog.setValue();
        this.oDialog.close();
      },
      _onMessagePopoverPress: function (oEvent) {
        var oSourceControl = oEvent.getSource();
        this._MessageNoti.then(
          function (oMessagePopover) {
            oMessagePopover.openBy(oSourceControl);
          }.bind(this)
        );
      },
      _handleCancel: function (oEvent) {
        var GIPage = this.getView().byId("Flushing"),
          footerState = GIPage.getShowFooter() ? false : true;
        GIPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Flushing");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        var getFormat = this._setFormatForm(oCell, "Edit");
        var oDialogModel = new JSONModel({ ...oCell.getObject() });
        batchForm.removeAllFormContainers();

        batchForm.addFormContainer(getFormat);
        this._BatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.setModel(oCell.sPath, "Path");
            oDialog.open();
          }.bind(this)
        );
        // this.getOwnerComponent()
        //   .getModel("ObjModel")
        //   .setProperty("/component", oCell.getObject(), null, true);
        // this.oRouter.navTo("RouteFlushingBatch", {
        //   Plant: this._Plant,
        //   PO: this._POId,
        //   PC: ProductCode,
        //   // StroLo: StorageLocation,
        // });
      },
      _onSaveBatchchange: function (event) {
        var batchDialogModel = this.oBatchDialog.getModel();
        var batchObj = batchDialogModel.getObject("/");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );

        var checkValidate = [];
        var Material = this._FormElement(batchForm, 0, 1).getAggregation(
          "items"
        )[0];
        var StroageLocation = this._FormElement(batchForm, 0, 2);
        var BatchNo = this._FormElement(batchForm, 0, 3);

        if (batchObj.BatchFlag == true) {
          if (batchObj.Batch !== "") {
            BatchNo.setValueState("None");
            checkValidate.push(true);
          } else {
            BatchNo.setValueState("Error");
            BatchNo.setValueStateText("โปรดระบุ Batch No.");
            checkValidate.push(false);
          }
          if (batchObj.Location !== "") {
            StroageLocation.setValueState("None");
            checkValidate.push(true);
          } else {
            StroageLocation.setValueState("Error");
            StroageLocation.setValueStateText("โปรดระบุ StroageLocation");
            checkValidate.push(false);
          }
        }

        if (batchObj.Material !== "") {
          Material.setValueState("None");
          checkValidate.push(true);
        } else {
          Material.setValueState("Error");
          Material.setValueStateText("โปรดระบุ Material");
          checkValidate.push(false);
        }

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          var getPath = this.oBatchDialog.getModel("Path");
          var oModel = this.getView().getModel("Flushing");
          oModel.setProperty(getPath, batchObj);
          oModel.refresh(true);
          this.oBatchDialog.close();
        }
      },
      _onCancelBatchchange: function (sEvent) {
        var oModel = this.getView().getModel("Flushing");
        oModel.refresh(true);
        this.oBatchDialog.close();
      },
      _setFormatForm: function (oContext, sType) {
        var result = FlushingForm.findFormName();
        var element, fContainer;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext, sType);
          FormEML.push(element);
        });

        fContainer = new FormContainer({
          formElements: FormEML,
        });
        return fContainer;
      },
      _detectBidingID: function (oValForm, oContext, sType) {
        var PCodEnabled;
        if (sType == "addNew") {
          PCodEnabled = true;
        } else {
          PCodEnabled = false;
        }
        var result, oInputHelp;

        var setFlexBox = new sap.m.FlexBox({
          alignItems: "Center",
          justifyContent: "SpaceBetween",
        });
        switch (oValForm.valueID) {
          case "Material":
            oInputHelp = new Input({
              enabled: PCodEnabled,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/ProductCodeList",
                template: new sap.ui.core.Item({
                  text: "{ProductCode}",
                }),
              },
              valueHelpRequest: this.onValueHelpProductCode.bind(this),
              value: {
                path: "/Material",
              },
            });

            var setSwitch = new sap.m.Switch({
              state: { path: "/InOut" },
              customTextOn: "IN",
              customTextOff: "OUT",
            });
            setFlexBox.addItem(oInputHelp);
            setFlexBox.addItem(setSwitch);
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [setFlexBox],
            });
            break;
          case "Location":
            oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/StorageList",
                template: new sap.ui.core.Item({
                  text: "{StorageLocation}",
                }),
              },
              valueHelpRequest: this.onValueHelpStorage.bind(this),
              value: {
                path: "/Location",
              },
            });

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });
            break;
          case "Batch":
            oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{Batch}",
                }),
              },
              valueHelpRequest: this.onValueHelpBatchNo.bind(this),
              value: {
                path: "/Batch",
              },
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });

            break;
          case "Qty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/Qty",
                  },
                  type: "Number",
                  enabled: true,
                  editable: true,
                  description: "Lts.",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "ItemText":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: "/ItemText",
                  },
                  editable: true,
                }),
              ],
            });
            break;
          case "ItemNo":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/ItemNo",
                  },
                  enabled: false,
                  editable: true,
                }),
              ],
            });
        }

        return result;
      },
    });
  }
);
