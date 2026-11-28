from app.models.reserva import Reserva


class ReservaRepository:
    def __init__(self, db):
        self.db = db

    def get_all(self):
        return self.db.query(Reserva).order_by(Reserva.id).all()

    def get_by_id(self, reserva_id):
        return self.db.get(Reserva, reserva_id)

    def get_by_matricula(self, matricula):
        return self.db.query(Reserva).filter(Reserva.matricula == matricula).first()

    def get_by_armario(self, numero_armario):
        return (
            self.db.query(Reserva)
            .filter(Reserva.numero_armario == numero_armario)
            .first()
        )

    def create(self, reserva):
        self.db.add(reserva)
        self.db.commit()
        self.db.refresh(reserva)
        return reserva

    def update(self, reserva, dados):
        for campo, valor in dados.items():
            setattr(reserva, campo, valor)
        self.db.commit()
        self.db.refresh(reserva)
        return reserva

    def delete(self, reserva):
        self.db.delete(reserva)
        self.db.commit()
        return reserva
