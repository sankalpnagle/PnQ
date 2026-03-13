import {
  Paper,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

const AddBulkClientTable = () => {
  const rows = [
    {
      clientName: "Client 1",
      startDate: "2023-10-01",
      endDate: "2023-10-31",
      companyIds: "123, 456",
      emailIds: "client1@example.com",
      mailLogic: "Logic A",
      mailerFormat: "Format 1",
    },
    {
      clientName: "Client 2",
      startDate: "2023-11-01",
      endDate: "2023-11-30",
      companyIds: "789, 101",
      emailIds: "client2@example.com",
      mailLogic: "Logic B",
      mailerFormat: "Format 2",
    },
  ];

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Client Name</TableCell>
            <TableCell>Start Date</TableCell>
            <TableCell>End Date</TableCell>
            <TableCell>Company IDs</TableCell>
            <TableCell>Email IDs</TableCell>
            <TableCell>Mail Logic</TableCell>
            <TableCell>Mailer Format</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>
              <TableCell>{row.clientName}</TableCell>
              <TableCell>{row.startDate}</TableCell>
              <TableCell>{row.endDate}</TableCell>
              <TableCell>{row.companyIds}</TableCell>
              <TableCell>{row.emailIds}</TableCell>
              <TableCell>{row.mailLogic}</TableCell>
              <TableCell>{row.mailerFormat}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default AddBulkClientTable;
