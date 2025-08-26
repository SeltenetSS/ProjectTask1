import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getClients, getClientSales } from '../db/database';

export const exportToExcel = async () => {
    try {

      let clientsData: any[] = [];
      await getClients(data => {
        clientsData = data;
      });
  
  
      let salesData: any[] = [];
      for (const client of clientsData) {
        await new Promise<void>((resolve) => {
          getClientSales(client.id, (sales) => {
            sales.forEach(sale => {
              salesData.push({
                ClientName: client.name,
                ClientPhone: client.phone,
                ClientEmail: client.email,
                SaleAmount: sale.amount,
                SaleDate: sale.date,
              });
            });
            resolve();
          });
        });
      }
  
   
      const ws = XLSX.utils.json_to_sheet(salesData.length > 0 ? salesData : [{ Note: 'No sales data available' }]);

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sales");

      const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });

      const filename = `${FileSystem.documentDirectory}sales_export_${Date.now()}.xlsx`;

      await FileSystem.writeAsStringAsync(filename, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(filename);
  
    } catch (error) {
      console.error("Export to Excel error:", error);
      alert("Export failed, please try again.");
    }
  };
  